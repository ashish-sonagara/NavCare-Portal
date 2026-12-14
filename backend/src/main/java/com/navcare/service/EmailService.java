package com.navcare.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Service
public class EmailService {

    private static final Logger LOGGER = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String senderAddress;

    public EmailService(
        JavaMailSender mailSender,
        @Value("${spring.mail.username:}") String senderAddress
    ) {
        this.mailSender = mailSender;
        this.senderAddress = senderAddress;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendPatientCreatedNotification(PatientCreatedEvent event) {
        try {
            sendNotification(event.familyEmail());
        } catch (IllegalArgumentException | IllegalStateException | MailException exception) {
            LOGGER.error(
                "Patient was created, but its email notification could not be sent ({})",
                exception.getClass().getSimpleName()
            );
        }
    }

    private void sendNotification(String recipient) {
        if (senderAddress == null || senderAddress.isBlank()) {
            throw new IllegalStateException("GMAIL_USERNAME is not configured");
        }
        if (recipient == null || recipient.isBlank()) {
            throw new IllegalArgumentException("Family email is missing");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderAddress);
        message.setTo(recipient);
        message.setSubject("NavCare patient registration");
        message.setText(
            "A patient has been registered in NavCare. "
                + "Please contact the hospital directly for more information."
        );
        mailSender.send(message);
    }
}
