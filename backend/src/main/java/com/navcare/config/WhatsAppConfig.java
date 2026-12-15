package com.navcare.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(WhatsAppProperties.class)
public class WhatsAppConfig {

    @Bean
    RestClient whatsAppRestClient(RestClient.Builder builder, WhatsAppProperties properties) {
        return builder.baseUrl(properties.getApi().getBaseUrl()).build();
    }
}
