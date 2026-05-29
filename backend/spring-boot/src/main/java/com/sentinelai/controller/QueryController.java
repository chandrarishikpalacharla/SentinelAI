package com.sentinelai.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@RestController
@RequestMapping("/api/query")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class QueryController {

    @Value("${app.fastapi.url}")
    private String fastapiUrl;

    private final RestTemplate restTemplate;

    @PostMapping
    public ResponseEntity<?> query(@RequestBody Map<String, String> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);
        return restTemplate.exchange(
                fastapiUrl + "/agent/query",
                HttpMethod.POST,
                request,
                Object.class
        );
    }
}