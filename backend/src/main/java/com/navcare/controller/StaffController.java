package com.navcare.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.navcare.dto.ApiResponse;
import com.navcare.dto.PageResponse;
import com.navcare.dto.PatientDTO;
import com.navcare.service.StaffService;

import jakarta.validation.Valid;

// TODO: once JWT is in place, read staffID from the token instead of trusting the request.
@CrossOrigin
@RestController
@RequestMapping("/staff")
public class StaffController {

    @Autowired
    private StaffService staffService;

    @GetMapping("/patient/patientList")
    public ResponseEntity<ApiResponse<PageResponse<PatientDTO>>> fetchAllPatients(
        @RequestParam Integer staffID,
        @RequestParam(defaultValue = "1") Integer pageNo,
        @RequestParam(defaultValue = "10") Integer pageSize,
        @RequestParam(required = false) String searchText
    ) {
        ApiResponse<PageResponse<PatientDTO>> response = staffService.fetchAllPatients(staffID, pageNo, pageSize, searchText);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @GetMapping("/patient/{patientID}")
    public ResponseEntity<ApiResponse<PatientDTO>> getPatientById(
        @PathVariable Long patientID,
        @RequestParam(required = false) Integer staffID
    ) {
        ApiResponse<PatientDTO> response = staffService.getPatientById(patientID, staffID);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @PostMapping("/patient/addPatient")
    public ResponseEntity<ApiResponse<Void>> createPatient(@Valid @RequestBody PatientDTO patient) {
        ApiResponse<Void> response = staffService.createPatient(patient);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @PutMapping("/patient/{patientID}")
    public ResponseEntity<ApiResponse<Void>> updatePatient(
        @PathVariable Long patientID,
        @Valid @RequestBody PatientDTO patient
    ) {
        ApiResponse<Void> response = staffService.updatePatient(patientID, patient);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @DeleteMapping("/patient/{patientID}")
    public ResponseEntity<ApiResponse<Void>> deletePatient(
        @PathVariable Long patientID,
        @RequestParam Integer staffID
    ) {
        ApiResponse<Void> response = staffService.deletePatient(patientID, staffID);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }
}
