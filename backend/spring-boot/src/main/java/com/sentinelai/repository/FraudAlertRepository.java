package com.sentinelai.repository;

import com.sentinelai.model.FraudAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FraudAlertRepository extends JpaRepository<FraudAlert, Long> {

    Page<FraudAlert> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<FraudAlert> findByResolvedOrderByCreatedAtDesc(boolean resolved, Pageable pageable);

    Page<FraudAlert> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);

    Page<FraudAlert> findByUserIdAndResolvedFalseOrderByCreatedAtDesc(String userId, Pageable pageable);

    Optional<FraudAlert> findByAlertId(String alertId);

    long countByResolvedFalse();
}