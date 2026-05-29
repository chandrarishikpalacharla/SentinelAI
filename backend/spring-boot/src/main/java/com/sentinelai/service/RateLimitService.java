package com.sentinelai.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import java.time.Duration;

@Service
@RequiredArgsConstructor
public class RateLimitService {

    private final RedisTemplate<String, Object> redisTemplate;

    @Value("${app.rate-limit.requests-per-minute}")
    private int requestsPerMinute;

    // returns true if the request is allowed, false if rate limited
    public boolean isAllowed(String key) {
        String redisKey = "rate_limit:" + key;
        Long count = redisTemplate.opsForValue().increment(redisKey);

        if (count == 1) {
            // first request — set 1-minute expiry
            redisTemplate.expire(redisKey, Duration.ofMinutes(1));
        }

        return count <= requestsPerMinute;
    }

    // check if a transaction result is cached in Redis
    public Object getCachedResult(String transactionId) {
        return redisTemplate.opsForValue().get("txn_result:" + transactionId);
    }

    public void cacheResult(String transactionId, Object result) {
        redisTemplate.opsForValue().set(
                "txn_result:" + transactionId,
                result,
                Duration.ofMinutes(10)
        );
    }
}
