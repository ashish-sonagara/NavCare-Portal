package com.navcare.service;

public record PatientCreatedEvent(Long patientId, String familyContactPhone, String familyEmail) {
}
