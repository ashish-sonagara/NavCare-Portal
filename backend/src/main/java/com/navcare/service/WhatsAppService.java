package com.navcare.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.navcare.config.WhatsAppProperties;
import com.navcare.dto.WhatsAppMessageRequest;

@Service
public class WhatsAppService {

    private static final Logger LOGGER = LoggerFactory.getLogger(WhatsAppService.class);
    private static final String API_VERSION_PATTERN = "v\\d+\\.\\d+";
    private static final String LOCAL_PHONE_PATTERN = "\\d{10}";

    private final RestClient restClient;
    private final WhatsAppProperties properties;

    public WhatsAppService(RestClient whatsAppRestClient, WhatsAppProperties properties) {
        this.restClient = whatsAppRestClient;
        this.properties = properties;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendPatientCreatedNotification(PatientCreatedEvent event) {
        try {
            sendTemplateMessage(event.familyContactPhone());
        } catch (IllegalArgumentException | IllegalStateException | RestClientException exception) {
            LOGGER.error("Patient was created, but its WhatsApp notification could not be sent", exception);
        }
    }

    private void sendTemplateMessage(String localPhoneNumber) {
        validateConfiguration();
        if (localPhoneNumber == null || !localPhoneNumber.matches(LOCAL_PHONE_PATTERN)) {
            throw new IllegalArgumentException("Family contact phone must contain exactly 10 digits");
        }

        String recipient = properties.getDefaultCountryCode() + localPhoneNumber;
        WhatsAppMessageRequest request = WhatsAppMessageRequest.templateMessage(
            recipient,
            properties.getTemplateName(),
            properties.getTemplateLanguage()
        );

        restClient.post()
            .uri("/{version}/{phoneNumberId}/messages",
                properties.getApi().getVersion(),
                properties.getPhoneNumberId())
            .headers(headers -> headers.setBearerAuth(properties.getAccessToken()))
            .contentType(MediaType.APPLICATION_JSON)
            .body(request)
            .retrieve()
            .toBodilessEntity();
    }

    private void validateConfiguration() {
        if (properties.getAccessToken() == null || properties.getAccessToken().isBlank()) {
            throw new IllegalStateException("WHATSAPP_ACCESS_TOKEN is not configured");
        }
        if (properties.getApi().getVersion() == null || !properties.getApi().getVersion().matches(API_VERSION_PATTERN)) {
            throw new IllegalStateException("Set WHATSAPP_API_VERSION to a supported numeric version in the form v<major>.<minor>");
        }
        if (properties.getPhoneNumberId() == null || properties.getPhoneNumberId().isBlank()) {
            throw new IllegalStateException("WhatsApp phone-number-id is not configured");
        }
        if (properties.getTemplateName() == null || properties.getTemplateName().isBlank()) {
            throw new IllegalStateException("WHATSAPP_TEMPLATE_NAME is not configured");
        }
        if (properties.getTemplateLanguage() == null || properties.getTemplateLanguage().isBlank()) {
            throw new IllegalStateException("WHATSAPP_TEMPLATE_LANGUAGE is not configured");
        }
        if (properties.getDefaultCountryCode() == null
            || !properties.getDefaultCountryCode().matches("[1-9]\\d{0,2}")) {
            throw new IllegalStateException("Set WHATSAPP_DEFAULT_COUNTRY_CODE without a leading plus sign");
        }
    }
}
