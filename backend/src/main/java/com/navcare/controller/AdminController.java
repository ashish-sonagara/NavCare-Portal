package com.navcare.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
import com.navcare.dto.StaffDTO;
import com.navcare.security.AuthUser;
import com.navcare.service.AdminService;

import jakarta.validation.Valid;

@RestController 
@RequestMapping("/admin")
public class AdminController {
    
    @Autowired 
    private AdminService adminService; 

    @GetMapping("/staff/{staffID}")
    public ResponseEntity<ApiResponse<StaffDTO>> getStaffById(
        @PathVariable Integer staffID,
        @AuthenticationPrincipal AuthUser user
    ) {
        ApiResponse<StaffDTO> response = adminService.getStaffById(staffID, user.userID());
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @PostMapping("staff/addStaff")
    public ResponseEntity<ApiResponse<Void>> createStaff(
        @Valid @RequestBody StaffDTO staff,
        @AuthenticationPrincipal AuthUser user
    ) {
        staff.setAdminID(user.userID()); // never trust the ID sent by the browser
        ApiResponse<Void> response = adminService.createStaff(staff);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @PutMapping("/staff/{staffID}")
    public ResponseEntity<ApiResponse<Void>> updateStaff(
        @PathVariable Integer staffID,
        @Valid @RequestBody StaffDTO staff,
        @AuthenticationPrincipal AuthUser user
    ) {
        staff.setAdminID(user.userID());
        ApiResponse<Void> response = adminService.updateStaff(staffID, staff);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }

    @GetMapping("/staff/staffList")
    public ResponseEntity<ApiResponse<PageResponse<StaffDTO>>> fetchAllStaffs(
        @AuthenticationPrincipal AuthUser user,
        @RequestParam(defaultValue = "1") Integer pageNo,
        @RequestParam(defaultValue = "10") Integer pageSize,
        @RequestParam(required = false) String searchText
    ) {
        ApiResponse<PageResponse<StaffDTO>> response = adminService.fetchAllStaffs(user.userID(), pageNo, pageSize, searchText);
        return ResponseEntity.status(response.getHttpCode()).body(response);
    }


}
