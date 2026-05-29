package com.sentinelai.controller;

import com.sentinelai.model.FraudAlert;
import com.sentinelai.service.FraudAlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final FraudAlertService fraudAlertService;

    @GetMapping
    public ResponseEntity<List<FraudAlert>> getAlerts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "false") boolean unresolvedOnly,
            @AuthenticationPrincipal UserDetails userDetails) {

        String userId = userDetails.getUsername();

        var result = unresolvedOnly
                ? fraudAlertService.getUnresolvedForUser(userId, PageRequest.of(page, size))
                : fraudAlertService.getAllAlertsForUser(userId, PageRequest.of(page, size));

        return ResponseEntity.ok(result.getContent());
    }

    @PutMapping("/{alertId}/resolve")
    public ResponseEntity<FraudAlert> resolve(@PathVariable String alertId) {
        return ResponseEntity.ok(fraudAlertService.resolve(alertId));
    }
}