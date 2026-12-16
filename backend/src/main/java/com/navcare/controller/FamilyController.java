package com.navcare.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navcare.dto.ApiResponse;
import com.navcare.dto.PatientDTO;
import com.navcare.service.StaffService;

/** Read-only view for the family link. No login needed. */
@RestController
@RequestMapping("/family")
public class FamilyController {

    @Autowired
    private StaffService staffService;

    @GetMapping("/patient/{patientID}")
    public ResponseEntity<ApiResponse<PatientDTO>> getPatient(@PathVariable Long patientID) {
        ApiResponse<PatientDTO> response = staffService.getPatientForFamily(patientID);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }
}
