package com.sentinelai.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    @Value("${kafka.topics.transaction-events}")
    private String transactionEventsTopic;

    @Value("${kafka.topics.fraud-results}")
    private String fraudResultsTopic;

    @Bean
    public NewTopic transactionEventsTopic() {
        return TopicBuilder.name(transactionEventsTopic)
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic fraudResultsTopic() {
        return TopicBuilder.name(fraudResultsTopic)
                .partitions(3)
                .replicas(1)
                .build();
    }
}
