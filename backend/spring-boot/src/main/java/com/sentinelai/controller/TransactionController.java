package com.sentinelai.controller;

import com.sentinelai.model.Transaction;
import com.sentinelai.service.RateLimitService;
import com.sentinelai.service.TransactionService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final RateLimitService rateLimitService;

    @PostMapping
    public ResponseEntity<?> submit(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {

        // rate limit by user email
        if (!rateLimitService.isAllowed(userDetails.getUsername())) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Rate limit exceeded. Max 60 requests/minute."));
        }

        Transaction txn = transactionService.submitTransaction(
                userDetails.getUsername(),
                new BigDecimal(body.get("amount").toString()),
                (String) body.get("merchant"),
                request.getRemoteAddr(),
                (String) body.getOrDefault("deviceId", "unknown")
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(txn);
    }

    @GetMapping
    public ResponseEntity<List<Transaction>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {

        String userId = userDetails.getUsername();

        Page<Transaction> result = status != null
                ? transactionService.getByStatusForUser(status, userId, PageRequest.of(page, size))
                : transactionService.getTransactionsForUser(userId, PageRequest.of(page, size));

        return ResponseEntity.ok(result.getContent());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {

        boolean deleted = transactionService.deleteTransaction(id, userDetails.getUsername());
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Transaction not found or not yours."));
        }
        return ResponseEntity.noContent().build();
    }
}
