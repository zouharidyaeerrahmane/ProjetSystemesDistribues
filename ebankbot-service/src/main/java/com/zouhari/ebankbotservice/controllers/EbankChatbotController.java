
package com.zouhari.ebankbotservice.controllers;

import com.zouhari.ebankbotservice.agents.EbankAgent;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
public class EbankChatbotController {

    private  EbankAgent ebankAgent;

    private static final String CONVERSATION_ID =
            "ebankbot-demo-qwen-v1";

    public EbankChatbotController(EbankAgent ebankAgent) {
        this.ebankAgent = ebankAgent;
    }


    @GetMapping(value = "/chat", produces = MediaType.TEXT_PLAIN_VALUE)
    public String chat(
            @RequestParam(
                    name = "query",
                    defaultValue = "Bonjour"
            ) String query) {

        return ebankAgent.chat(new Prompt(query));
    }

    @GetMapping(value = "/chatStream", produces = MediaType.TEXT_PLAIN_VALUE + ";charset=UTF-8")
    public Flux<String> chatStream(
            @RequestParam(name = "query", defaultValue = "Bonjour") String query) {
        return ebankAgent.chatStream(new Prompt(query));
    }
}
