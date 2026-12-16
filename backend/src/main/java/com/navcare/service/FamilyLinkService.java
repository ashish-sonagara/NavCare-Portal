package com.navcare.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class FamilyLinkService {

    private final String baseUrl;

    public FamilyLinkService(@Value("${navcare.family-link.base-url:http://localhost:4200}") String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String buildLink(Long patientId) {
        return baseUrl + "/family/patient/" + patientId;
    }
}
