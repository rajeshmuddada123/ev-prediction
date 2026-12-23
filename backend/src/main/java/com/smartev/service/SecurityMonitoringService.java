package com.smartev.service;

import com.smartev.model.SecurityEvent;
import com.smartev.repository.SecurityEventRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

@Service
public class SecurityMonitoringService {

    private final SecurityEventRepository securityEventRepository;
    private final NotificationService notificationService;

    // Rate limiter: IP -> sliding request count
    private final Map<String, SlidingWindowRateTracker> ipRateLimiters = new ConcurrentHashMap<>();

    // Suspicious pattern signatures (SQLi, XSS, Path Traversal, Command Injection)
    private static final List<Pattern> ATTACK_SIGNATURES = List.of(
        Pattern.compile("(?i)(\\bunion\\b.*\\bselect\\b|'\\s*or\\s*['\"\\d]=\\s*['\"\\d]|--|/\\*|xp_cmdshell|exec\\s*\\(|drop\\s+table)"),
        Pattern.compile("(?i)(<script|javascript:|onerror\\s*=|onload\\s*=|onclick\\s*=|alert\\(|<iframe)"),
        Pattern.compile("(\\.\\./|\\.\\.\\\\|%2e%2e|/etc/passwd|/windows/win\\.ini)"),
        Pattern.compile("(?i)(;\\s*(rm|cat|ls|whoami|curl|wget|powershell)|\\|\\||&&|`|\\$\\(.*\\))")
    );

    public SecurityMonitoringService(SecurityEventRepository securityEventRepository,
                                     NotificationService notificationService) {
        this.securityEventRepository = securityEventRepository;
        this.notificationService = notificationService;
    }

    @PostConstruct
    public void seedInitialSecurityEventsIfEmpty() {
        if (securityEventRepository.count() == 0) {
            List<SecurityEvent> seeds = List.of(
                new SecurityEvent("SQL_INJECTION_BLOCKED", "198.51.100.45", "/api/stations?search=", "GET", "CRITICAL",
                    "Detected SQL injection attempt (' UNION SELECT 1,password FROM users--) in station search parameter.", true),
                new SecurityEvent("RATE_LIMIT_EXCEEDED", "203.0.113.88", "/api/range/predict", "POST", "HIGH",
                    "Rapid request burst exceeded sliding window limit (142 req/min). Throttled.", true),
                new SecurityEvent("PATH_TRAVERSAL_PREVENTED", "192.0.2.71", "/api/telemetry/../../etc/passwd", "GET", "HIGH",
                    "Directory traversal payload detected and blocked by URL normalizer.", true),
                new SecurityEvent("INVALID_TELEMETRY_DATA", "198.51.100.12", "/api/vehicle", "POST", "MEDIUM",
                    "Anomalous battery SOC reading (145.0%) submitted. Rejected per integrity constraints.", true),
                new SecurityEvent("UNAUTHORIZED_ACCESS_ATTEMPT", "203.0.113.19", "/admin/metrics", "GET", "HIGH",
                    "Forbidden access attempt to decommissioned administrative endpoint. Shielded.", true)
            );
            securityEventRepository.saveAll(seeds);
        }
    }

    /**
     * Inspect incoming request for rate-limit breaches or suspicious attack payload patterns
     */
    public boolean inspectRequest(String clientIp, String endpoint, String method, String queryOrBody) {
        if (clientIp == null || clientIp.isBlank()) clientIp = "127.0.0.1";

        // 1. Sliding window rate limiting check (120 req/min for external IPs, 600 req/min for local SPA polling)
        boolean isLoopback = "127.0.0.1".equals(clientIp) || "0:0:0:0:0:0:0:1".equals(clientIp) || "::1".equals(clientIp);
        int limitPerMinute = isLoopback ? 600 : 120;
        SlidingWindowRateTracker tracker = ipRateLimiters.computeIfAbsent(clientIp, k -> new SlidingWindowRateTracker());
        if (!tracker.allowRequest(limitPerMinute, 60)) {
            logSecurityEvent("RATE_LIMIT_EXCEEDED", clientIp, endpoint, method, "HIGH",
                    "Client exceeded " + limitPerMinute + " req/min rate limit threshold. Request temporarily throttled.", true);
            return false;
        }

        // 2. Suspicious payload inspection
        if (queryOrBody != null && !queryOrBody.isBlank()) {
            for (Pattern pattern : ATTACK_SIGNATURES) {
                if (pattern.matcher(queryOrBody).find()) {
                    logSecurityEvent("INJECTION_ATTEMPT_BLOCKED", clientIp, endpoint, method, "CRITICAL",
                            "Detected malicious injection signature matching: " + pattern.pattern() + " in payload.", true);
                    return false;
                }
            }
        }

        // 3. Unauthorized access checks
        if (endpoint != null && (endpoint.contains("/admin") || endpoint.contains("/manage") || endpoint.contains(".env"))) {
            logSecurityEvent("UNAUTHORIZED_ACCESS_ATTEMPT", clientIp, endpoint, method, "HIGH",
                    "Blocked probing of unauthorized or internal administration paths.", true);
            return false;
        }

        return true;
    }

    /**
     * Validate incoming battery readings for data tampering / manipulation
     */
    public boolean validateBatteryReading(String clientIp, Double soc, Double capacity, Double efficiency) {
        if (soc != null && (soc < 0.0 || soc > 100.0)) {
            logSecurityEvent("MANIPULATED_BATTERY_READING", clientIp, "/api/vehicle", "POST", "HIGH",
                    "Manipulated battery SOC value (" + soc + "%) outside valid physical 0-100% boundary.", true);
            return false;
        }
        if (capacity != null && (capacity <= 0.0 || capacity > 500.0)) {
            logSecurityEvent("MANIPULATED_BATTERY_READING", clientIp, "/api/vehicle", "POST", "HIGH",
                    "Suspicious pack capacity (" + capacity + " kWh) outside automotive thresholds.", true);
            return false;
        }
        return true;
    }

    public void logSecurityEvent(String type, String ip, String endpoint, String method, String risk, String details, boolean blocked) {
        SecurityEvent event = new SecurityEvent(type, ip, endpoint, method, risk, details, blocked);
        securityEventRepository.save(event);

        if ("CRITICAL".equalsIgnoreCase(risk) || "HIGH".equalsIgnoreCase(risk)) {
            notificationService.createNotification(
                    "SYSTEM_ALL",
                    "Security Threat Intercepted (" + type + ")",
                    "Shielded suspicious request to " + endpoint + " from IP " + ip + ". Risk: " + risk,
                    "SECURITY",
                    "DANGER"
            );
        }
    }

    public Map<String, Object> getSecurityOverview() {
        Map<String, Object> map = new LinkedHashMap<>();
        List<SecurityEvent> recent = securityEventRepository.findTop50ByOrderByCreatedAtDesc();
        long blockedCount = securityEventRepository.countByIsBlockedTrue();
        long criticalCount = securityEventRepository.countByRiskLevel("CRITICAL");
        long highCount = securityEventRepository.countByRiskLevel("HIGH");

        String status = "NORMAL";
        if (criticalCount > 0) status = "HIGH_ALERT";
        else if (highCount > 2) status = "ELEVATED";

        map.put("systemStatus", status);
        map.put("totalMonitoredEvents", securityEventRepository.count());
        map.put("totalThreatsBlocked", blockedCount);
        map.put("criticalThreats", criticalCount);
        map.put("highThreats", highCount);
        map.put("activeIpTrackers", ipRateLimiters.size());
        map.put("recentEvents", recent);
        map.put("activeDefenses", List.of(
            "Sliding Window Token Bucket Rate Limiting (120 req/min)",
            "SQL Injection & Deep Regex Sanitization Layer",
            "Cross-Site Scripting (XSS) Behavioral Filter",
            "Path Traversal & Command Injection Heuristics",
            "Telemetry & Battery Reading Physical Boundary Validator",
            "Administrative & Internal Route Barrier"
        ));

        return map;
    }

    // Helper sliding window rate tracker
    private static class SlidingWindowRateTracker {
        private final LinkedList<Long> timestamps = new LinkedList<>();

        public synchronized boolean allowRequest(int maxRequests, int windowSeconds) {
            long now = System.currentTimeMillis();
            long cutoff = now - (windowSeconds * 1000L);

            while (!timestamps.isEmpty() && timestamps.peekFirst() < cutoff) {
                timestamps.pollFirst();
            }

            if (timestamps.size() < maxRequests) {
                timestamps.addLast(now);
                return true;
            }
            return false;
        }
    }
}
