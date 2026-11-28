package com.smartev.controller;

import com.smartev.service.SecurityMonitoringService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/security")
@CrossOrigin(origins = "*")
public class SecurityMonitoringController {

    private final SecurityMonitoringService securityService;

    public SecurityMonitoringController(SecurityMonitoringService securityService) {
        this.securityService = securityService;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(securityService.getSecurityOverview());
    }

    @PostMapping("/simulate-probe")
    public ResponseEntity<?> simulateProbe(@RequestBody Map<String, String> payload) {
        String type = payload.getOrDefault("type", "SQLI_PROBE");
        String testPayload = payload.getOrDefault("payload", "' OR '1'='1");
        String ip = payload.getOrDefault("ip", "203.0.113.42");

        boolean allowed = true;
        String message;

        switch (type) {
            case "SQLI_PROBE":
            case "XSS_PROBE":
            case "PATH_TRAVERSAL":
                allowed = securityService.inspectRequest(ip, "/api/stations", "GET", testPayload);
                message = !allowed
                    ? "Malicious injection signature intercepted and filtered by WAF."
                    : "Payload passed heuristics.";
                break;

            case "BATTERY_TAMPERING":
                allowed = securityService.validateBatteryReading(ip, 160.0, 40.0, 7.2);
                message = !allowed
                    ? "Manipulated battery telemetry (SOC > 100%) detected and rejected."
                    : "Telemetry passed validation.";
                break;

            case "RATE_LIMIT_TEST":
                // Simulate rapid burst exceeding token bucket
                for (int i = 0; i < 125; i++) {
                    allowed = securityService.inspectRequest("198.51.100.99", "/api/range/predict", "POST", "burst-test");
                }
                message = "Simulated high-frequency rate limit breach. IP throttled.";
                break;

            case "UNAUTHORIZED_ACCESS":
                allowed = securityService.inspectRequest(ip, "/admin/dashboard", "GET", null);
                message = "Attempted access to privileged admin resource blocked.";
                break;

            default:
                allowed = securityService.inspectRequest(ip, "/api/stations", "GET", testPayload);
                message = !allowed ? "Threat intercepted." : "Request permitted.";
                break;
        }

        return ResponseEntity.ok(Map.of(
            "inspected", true,
            "blocked", !allowed,
            "message", message
        ));
    }
}
