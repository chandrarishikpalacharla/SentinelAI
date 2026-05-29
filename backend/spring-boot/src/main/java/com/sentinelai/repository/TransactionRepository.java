package com.sentinelai.repository;

import com.sentinelai.model.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, String> {

    Page<Transaction> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<Transaction> findByStatusOrderByCreatedAtDesc(Transaction.TransactionStatus status, Pageable pageable);

    Page<Transaction> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);

    Page<Transaction> findByUserIdAndStatusOrderByCreatedAtDesc(String userId, Transaction.TransactionStatus status, Pageable pageable);

    List<Transaction> findByUserIdOrderByCreatedAtDesc(String userId);

    long countByStatus(Transaction.TransactionStatus status);

    long countByCreatedAtAfter(LocalDateTime after);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.status = 'BLOCKED' AND t.createdAt >= :since")
    long countBlockedSince(@Param("since") LocalDateTime since);

    @Query(value = "SELECT DATE(created_at) as day, " +
            "SUM(CASE WHEN status = 'ALLOWED' THEN 1 ELSE 0 END) as allowed, " +
            "SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) as blocked " +
            "FROM transactions WHERE created_at >= :since " +
            "GROUP BY DATE(created_at) ORDER BY DATE(created_at)",
            nativeQuery = true)
    List<Object[]> getDailyTrend(@Param("since") LocalDateTime since);

    long countByUserId(String userId);

    long countByUserIdAndCreatedAtAfter(String userId, LocalDateTime after);

    long countByUserIdAndStatus(String userId, Transaction.TransactionStatus status);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.userId = :userId AND t.status = 'BLOCKED' AND t.createdAt >= :since")
    long countBlockedSinceForUser(@Param("userId") String userId, @Param("since") LocalDateTime since);

    @Query(value = "SELECT DATE(created_at) as day, " +
            "SUM(CASE WHEN status = 'ALLOWED' THEN 1 ELSE 0 END) as allowed, " +
            "SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) as blocked " +
            "FROM transactions WHERE created_at >= :since AND user_id = :userId " +
            "GROUP BY DATE(created_at) ORDER BY DATE(created_at)",
            nativeQuery = true)
    List<Object[]> getDailyTrendForUser(@Param("since") LocalDateTime since, @Param("userId") String userId);
}
