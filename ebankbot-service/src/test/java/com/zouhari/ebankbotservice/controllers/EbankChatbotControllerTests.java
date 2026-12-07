package com.zouhari.ebankbotservice.controllers;

import com.zouhari.ebankbotservice.agents.EbankAgent;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import reactor.core.publisher.Flux;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class EbankChatbotControllerTests {
    @Mock
    private EbankAgent ebankAgent;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new EbankChatbotController(ebankAgent)).build();
    }

    @Test
    void chatReturnsPlainText() throws Exception {
        when(ebankAgent.chat(any(Prompt.class))).thenReturn("**Bonjour**");

        mockMvc.perform(get("/chat").param("query", "Bonjour"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_PLAIN))
                .andExpect(content().string("**Bonjour**"));

        verify(ebankAgent).chat(any(Prompt.class));
    }

    @Test
    void chatStreamReturnsRawTextWithoutSseFraming() throws Exception {
        when(ebankAgent.chatStream(any(Prompt.class)))
                .thenReturn(Flux.just("Bonjour ", "**EBank**", "\nÉpargne : 3 400 € — 客户"));

        MvcResult result = mockMvc.perform(get("/chatStream").param("query", "Bonjour"))
                .andExpect(request().asyncStarted())
                .andReturn();

        mockMvc.perform(asyncDispatch(result))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_PLAIN))
                .andExpect(content().string("Bonjour **EBank**\nÉpargne : 3 400 € — 客户"));

        verify(ebankAgent).chatStream(any(Prompt.class));
    }
}
