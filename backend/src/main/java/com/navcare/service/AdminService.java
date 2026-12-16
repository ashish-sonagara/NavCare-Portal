package com.navcare.service;

import java.security.Principal;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.navcare.dto.ApiResponse;
import com.navcare.dto.PageResponse;
import com.navcare.dto.StaffDTO;
import com.navcare.dto.UserDTO;
import com.navcare.model.Admin;
import com.navcare.model.Role;
import com.navcare.model.Staff;
import com.navcare.repository.AdminDAO;
import com.navcare.repository.StaffDAO;

@Service 
public class AdminService {

   @Autowired
   private StaffDAO staffDAO;

   @Autowired
   private AdminDAO adminDAO;

   private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(10);

   @Transactional(readOnly = true)
   public ApiResponse<StaffDTO> getStaffById(Integer staffID, Integer adminID) {
      Optional<Staff> staffOPT = staffDAO.findById(staffID);

      if (staffOPT.isEmpty() || !staffOPT.get().getAdmin().getAdminID().equals(adminID)) {
         return new ApiResponse<>("Staff not found", null, HttpStatus.NOT_FOUND.value(), false);
      }

      return new ApiResponse<>(
         "Staff retrieved successfully",
         toStaffDTO(staffOPT.get()),
         HttpStatus.OK.value(),
         true
      );
   }

   public ApiResponse<Void> createStaff(StaffDTO staff) {

      if (staff.getPassword() == null || staff.getPassword().isBlank()) {
         return new ApiResponse<>("Password is required", null, HttpStatus.BAD_REQUEST.value(), false);
      }

      if (staffDAO.findByUserName(staff.getUserName()).isPresent()) {
         return new ApiResponse<>(
            "Staff with the same username already exists",
            null,
            HttpStatus.BAD_REQUEST.value(),
            false
         );
      }

      if (staffDAO.findByPhoneNumber(staff.getPhoneNumber()).isPresent()) {
         return new ApiResponse<>(
            "Staff with the same phone number already exists",
            null,
            HttpStatus.BAD_REQUEST.value(),
            false
         );
      }
      
      if (staffDAO.findByEmail(staff.getEmail()).isPresent()) {
         return new ApiResponse<>(
            "Staff with the same email already exists",
            null,
            HttpStatus.BAD_REQUEST.value(),
            false
         );
      }

      Optional<Admin> adminOPT = adminDAO.findById(staff.getAdminID());

      if (adminOPT.isEmpty()) {
         return new ApiResponse<>(
            "Admin ID not found",
            null,
            HttpStatus.BAD_REQUEST.value(),
            false
         );
      }

      Staff newStaff = new Staff();
      newStaff.setName(staff.getName());
      newStaff.setUserName(staff.getUserName());
      newStaff.setPhoneNumber(staff.getPhoneNumber());
      newStaff.setEmail(staff.getEmail());
      newStaff.setDateOfBirth(staff.getDateOfBirth());
      newStaff.setHospitalName(staff.getHospitalName().trim());
      newStaff.setBranchName(staff.getBranchName() == null || staff.getBranchName().isBlank() ? null : staff.getBranchName().trim());
      newStaff.setCity(staff.getCity().trim());
      newStaff.setPassword(encoder.encode(staff.getPassword()));
      newStaff.setRole(Role.STAFF);
      newStaff.setAdmin(adminOPT.get());
      newStaff.setCreatedAt(new Date());

      staffDAO.save(newStaff);

      return new ApiResponse<>(
         "Staff created successfully",
         null,
         HttpStatus.CREATED.value(),
         true
      );

   }

   @Transactional
   public ApiResponse<Void> updateStaff(Integer staffID, StaffDTO request) {

      // Step 1: the staff member must exist and belong to this admin.
      Optional<Staff> staffOPT = staffDAO.findById(staffID);
      if (staffOPT.isEmpty() || !staffOPT.get().getAdmin().getAdminID().equals(request.getAdminID())) {
         return new ApiResponse<>("Staff not found", null, HttpStatus.NOT_FOUND.value(), false);
      }
      Staff staff = staffOPT.get();

      // Step 2: username, phone and email must stay unique (ignoring this staff's own row).
      if (isTakenByOther(staffDAO.findByUserName(request.getUserName()), staffID)) {
         return new ApiResponse<>("Staff with the same username already exists", null, HttpStatus.BAD_REQUEST.value(), false);
      }
      if (isTakenByOther(staffDAO.findByPhoneNumber(request.getPhoneNumber()), staffID)) {
         return new ApiResponse<>("Staff with the same phone number already exists", null, HttpStatus.BAD_REQUEST.value(), false);
      }
      if (isTakenByOther(staffDAO.findByEmail(request.getEmail()), staffID)) {
         return new ApiResponse<>("Staff with the same email already exists", null, HttpStatus.BAD_REQUEST.value(), false);
      }

      // Step 3: copy the new values onto the existing row.
      staff.setName(request.getName().trim());
      staff.setUserName(request.getUserName().trim());
      staff.setPhoneNumber(request.getPhoneNumber());
      staff.setEmail(request.getEmail().trim());
      staff.setDateOfBirth(request.getDateOfBirth());
      staff.setHospitalName(request.getHospitalName().trim());
      staff.setBranchName(request.getBranchName() == null || request.getBranchName().isBlank() ? null : request.getBranchName().trim());
      staff.setCity(request.getCity().trim());

      // Only change the password when a new one was sent.
      if (request.getPassword() != null && !request.getPassword().isBlank()) {
         staff.setPassword(encoder.encode(request.getPassword()));
      }

      staffDAO.save(staff);

      return new ApiResponse<>("Staff updated successfully", null, HttpStatus.OK.value(), true);
   }

   private boolean isTakenByOther(Optional<Staff> found, Integer staffID) {
      return found.isPresent() && !found.get().getStaffID().equals(staffID);
   }

   @Transactional(readOnly = true)
   public ApiResponse<PageResponse<StaffDTO>> fetchAllStaffs(Integer adminID, Integer pageNo, Integer pageSize, String searchText) {

      // Step 1: Spring counts pages from 0, the frontend counts from 1.
      Pageable pageable = PageRequest.of(pageNo - 1, pageSize, Sort.by("createdAt").descending());

      // Step 2: get this admin's staff, filtered by the search text if there is one.
      Page<Staff> staffPage;
      if (searchText == null || searchText.isBlank()) {
         staffPage = staffDAO.findByAdmin_AdminID(adminID, pageable);
      } else {
         staffPage = staffDAO.searchStaffs(adminID, searchText.trim(), pageable);
      }

      // Step 3: convert each Staff entity to a StaffDTO (never send the password).
      List<StaffDTO> records = staffPage.getContent().stream()
         .map(this::toStaffDTO)
         .toList();

      // Step 4: wrap it as { pageNo, totalRecords, records }.
      PageResponse<StaffDTO> page = new PageResponse<>(pageNo, staffPage.getTotalElements(), records);

      return new ApiResponse<>(
         "Staff list fetched successfully",
         page,
         HttpStatus.OK.value(),
         true
      );
   }

   private StaffDTO toStaffDTO(Staff staff) {
      StaffDTO dto = new StaffDTO();
      dto.setStaffID(staff.getStaffID());
      dto.setName(staff.getName());
      dto.setUserName(staff.getUserName());
      dto.setPhoneNumber(staff.getPhoneNumber());
      dto.setEmail(staff.getEmail());
      dto.setDateOfBirth(staff.getDateOfBirth());
      dto.setHospitalName(staff.getHospitalName());
      dto.setBranchName(staff.getBranchName());
      dto.setCity(staff.getCity());
      dto.setRole(staff.getRole());
      dto.setAdminID(staff.getAdmin().getAdminID());
      dto.setCreatedAt(staff.getCreatedAt());
      return dto;
   }

}
