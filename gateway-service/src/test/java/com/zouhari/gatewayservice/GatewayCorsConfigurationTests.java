package com.zouhari.gatewayservice;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "eureka.client.enabled=false"
})
class GatewayCorsConfigurationTests {
    @LocalServerPort
    private int port;

    @Test
    void allowsAngularPreflightWithoutContactingAMicroservice() throws Exception {
        HttpResponse<String> response = preflight("http://localhost:4200", "POST");

        assertEquals(200, response.statusCode());
        assertEquals("http://localhost:4200",
                response.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
    }

    @Test
    void alsoAllowsTheLoopbackFrontendOrigin() throws Exception {
        HttpResponse<String> response = preflight("http://127.0.0.1:4200", "GET");

        assertEquals(200, response.statusCode());
        assertEquals("http://127.0.0.1:4200",
                response.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
    }

    @Test
    void rejectsUntrustedOrigins() throws Exception {
        assertEquals(403, preflight("https://untrusted.example", "POST").statusCode());
    }

    private HttpResponse<String> preflight(String origin, String method) throws Exception {
        try (HttpClient client = HttpClient.newHttpClient()) {
            HttpRequest request = HttpRequest.newBuilder(
                            URI.create("http://localhost:" + port + "/EBANK-SERVICE/accounts"))
                    .header("Origin", origin)
                    .header("Access-Control-Request-Method", method)
                    .header("Access-Control-Request-Headers", "content-type")
                    .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                    .build();
            return client.send(request, HttpResponse.BodyHandlers.ofString());
        }
    }
}
