package com.navcare.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.navcare.dto.ApiResponse;
import com.navcare.dto.PageResponse;
import com.navcare.dto.PatientDTO;
import com.navcare.model.Patient;
import com.navcare.model.Staff;
import com.navcare.repository.PatientDAO;
import com.navcare.repository.StaffDAO;

/** Everything a staff member can do with their patients. */
@Service
public class StaffService {

   @Autowired
   private PatientDAO patientDAO;

   @Autowired
   private StaffDAO staffDAO;

   @Autowired
   private ApplicationEventPublisher eventPublisher;

   @Transactional(readOnly = true)
   public ApiResponse<PageResponse<PatientDTO>> fetchAllPatients(Integer staffID, Integer pageNo, Integer pageSize, String searchText) {

      // Step 1: Spring counts pages from 0, the frontend counts from 1.
      Pageable pageable = PageRequest.of(pageNo - 1, pageSize, Sort.by("admittedAt").descending());

      // Step 2: get this staff member's patients, filtered by the search text if there is one.
      Page<Patient> patientPage;
      if (searchText == null || searchText.isBlank()) {
         patientPage = patientDAO.findByStaff_StaffID(staffID, pageable);
      } else {
         patientPage = patientDAO.searchPatients(staffID, searchText.trim(), pageable);
      }

      // Step 3: convert each Patient entity to a PatientDTO.
      List<PatientDTO> records = patientPage.getContent().stream()
         .map(this::toPatientDTO)
         .toList();

      // Step 4: wrap it as { pageNo, totalRecords, records }.
      PageResponse<PatientDTO> page = new PageResponse<>(pageNo, patientPage.getTotalElements(), records);

      return new ApiResponse<>("Patient list fetched successfully", page, HttpStatus.OK.value(), true);
   }

   @Transactional(readOnly = true)
   public ApiResponse<PatientDTO> getPatientById(Long patientID, Integer staffID) {
      return toPatientResponse(findOwnedPatient(patientID, staffID));
   }

   /** Read-only view opened from the family link, so there is no owner to check. */
   @Transactional(readOnly = true)
   public ApiResponse<PatientDTO> getPatientForFamily(Long patientID) {
      return toPatientResponse(patientDAO.findById(patientID));
   }

   private ApiResponse<PatientDTO> toPatientResponse(Optional<Patient> patientOPT) {
      if (patientOPT.isEmpty()) {
         return new ApiResponse<>("Patient not found", null, HttpStatus.NOT_FOUND.value(), false);
      }

      return new ApiResponse<>("Patient retrieved successfully", toPatientDTO(patientOPT.get()), HttpStatus.OK.value(), true);
   }

   @Transactional
   public ApiResponse<Void> createPatient(PatientDTO request) {
      Optional<Staff> staffOPT = staffDAO.findById(request.getStaffID());

      if (staffOPT.isEmpty()) {
         return new ApiResponse<>("Staff ID not found", null, HttpStatus.BAD_REQUEST.value(), false);
      }

      Patient patient = new Patient();
      copyFields(request, patient);
      patient.setStaff(staffOPT.get());
      patient.setAdmittedAt(new Date());

      patientDAO.save(patient);
      eventPublisher.publishEvent(new PatientCreatedEvent(
         patient.getId(),
         patient.getFamilyContactPhone(),
         patient.getFamilyEmail()
      ));

      return new ApiResponse<>("Patient created successfully", null, HttpStatus.CREATED.value(), true);
   }

   @Transactional
   public ApiResponse<Void> updatePatient(Long patientID, PatientDTO request) {
      Optional<Patient> patientOPT = findOwnedPatient(patientID, request.getStaffID());

      if (patientOPT.isEmpty()) {
         return new ApiResponse<>("Patient not found", null, HttpStatus.NOT_FOUND.value(), false);
      }

      Patient patient = patientOPT.get();
      copyFields(request, patient);
      patientDAO.save(patient);

      return new ApiResponse<>("Patient updated successfully", null, HttpStatus.OK.value(), true);
   }

   @Transactional
   public ApiResponse<Void> deletePatient(Long patientID, Integer staffID) {
      Optional<Patient> patientOPT = findOwnedPatient(patientID, staffID);

      if (patientOPT.isEmpty()) {
         return new ApiResponse<>("Patient not found", null, HttpStatus.NOT_FOUND.value(), false);
      }

      patientDAO.delete(patientOPT.get());

      return new ApiResponse<>("Patient deleted successfully", null, HttpStatus.OK.value(), true);
   }

   /** A patient is only visible to the staff member who registered them. */
   private Optional<Patient> findOwnedPatient(Long patientID, Integer staffID) {
      return patientDAO.findById(patientID)
         .filter(p -> p.getStaff() != null && p.getStaff().getStaffID().equals(staffID));
   }

   /** Copies the editable fields from the request onto the entity (used by create and update). */
   private void copyFields(PatientDTO request, Patient patient) {
      patient.setPatientName(request.getPatientName().trim());
      patient.setPhoneNumber(blankToNull(request.getPhoneNumber()));
      patient.setAge(request.getAge());
      patient.setGender(request.getGender());
      patient.setWard(blankToNull(request.getWard()));
      patient.setBedNumber(blankToNull(request.getBedNumber()));
      patient.setCurrentCondition(request.getCurrentCondition());
      patient.setSurgeryRequired(request.isSurgeryRequired());
      patient.setInjuryDescription(blankToNull(request.getInjuryDescription()));
      patient.setFamilyContactName(request.getFamilyContactName().trim());
      patient.setFamilyContactPhone(request.getFamilyContactPhone());
      patient.setFamilyEmail(request.getFamilyEmail().trim());
      patient.setHospitalName(request.getHospitalName().trim());
      patient.setBranchName(blankToNull(request.getBranchName()));
      patient.setNavigationLink(blankToNull(request.getNavigationLink()));
   }

   private PatientDTO toPatientDTO(Patient patient) {
      PatientDTO dto = new PatientDTO();
      dto.setId(patient.getId());
      dto.setPatientName(patient.getPatientName());
      dto.setPhoneNumber(patient.getPhoneNumber());
      dto.setAge(patient.getAge());
      dto.setGender(patient.getGender());
      dto.setWard(patient.getWard());
      dto.setBedNumber(patient.getBedNumber());
      dto.setCurrentCondition(patient.getCurrentCondition());
      dto.setSurgeryRequired(Boolean.TRUE.equals(patient.getSurgeryRequired()));
      dto.setInjuryDescription(patient.getInjuryDescription());
      dto.setFamilyContactName(patient.getFamilyContactName());
      dto.setFamilyContactPhone(patient.getFamilyContactPhone());
      dto.setFamilyEmail(patient.getFamilyEmail());
      dto.setHospitalName(patient.getHospitalName());
      dto.setBranchName(patient.getBranchName());
      dto.setNavigationLink(patient.getNavigationLink());
      dto.setStaffID(patient.getStaff() != null ? patient.getStaff().getStaffID() : null);
      dto.setAdmittedAt(patient.getAdmittedAt());
      return dto;
   }

   private String blankToNull(String value) {
      return value == null || value.isBlank() ? null : value.trim();
   }
}
