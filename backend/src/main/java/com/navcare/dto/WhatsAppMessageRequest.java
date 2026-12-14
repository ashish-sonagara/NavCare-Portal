package com.navcare.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WhatsAppMessageRequest(
    @JsonProperty("messaging_product") String messagingProduct,
    String to,
    String type,
    Template template
) {

    public static WhatsAppMessageRequest templateMessage(String recipient, String name, String language) {
        return new WhatsAppMessageRequest(
            "whatsapp",
            recipient,
            "template",
            new Template(name, new Language(language))
        );
    }

    public record Template(String name, Language language) {
    }

    public record Language(String code) {
    }
}
