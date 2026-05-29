package com.sentinelai.service;

import com.sentinelai.model.FraudAlert;
import com.sentinelai.repository.FraudAlertRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class FraudAlertService {

    private final FraudAlertRepository fraudAlertRepository;

    public Page<FraudAlert> getAllAlerts(Pageable pageable) {
        return fraudAlertRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<FraudAlert> getUnresolved(Pageable pageable) {
        return fraudAlertRepository.findByResolvedOrderByCreatedAtDesc(false, pageable);
    }

    public Page<FraudAlert> getAllAlertsForUser(String userId, Pageable pageable) {
        return fraudAlertRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    public Page<FraudAlert> getUnresolvedForUser(String userId, Pageable pageable) {
        return fraudAlertRepository.findByUserIdAndResolvedFalseOrderByCreatedAtDesc(userId, pageable);
    }

    public FraudAlert resolve(String alertId) {
        FraudAlert alert = fraudAlertRepository.findByAlertId(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found: " + alertId));
        alert.setResolved(true);
        alert.setResolvedAt(LocalDateTime.now());
        return fraudAlertRepository.save(alert);
    }

    public long countUnresolved() {
        return fraudAlertRepository.countByResolvedFalse();
    }
}