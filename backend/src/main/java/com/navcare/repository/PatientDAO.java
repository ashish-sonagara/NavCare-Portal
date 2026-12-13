package com.navcare.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.navcare.model.Patient;

@Repository
public interface PatientDAO extends JpaRepository<Patient, Long> {

    // All patients registered by one staff member (uses the staff_id foreign key).
    Page<Patient> findByStaff_StaffID(Integer staffID, Pageable pageable);

    @Query("""
        SELECT p FROM Patient p
        WHERE p.staff.staffID = :staffID
          AND (LOWER(p.patientName) LIKE LOWER(CONCAT('%', :searchText, '%'))
           OR p.phoneNumber LIKE CONCAT('%', :searchText, '%')
           OR LOWER(p.familyContactName) LIKE LOWER(CONCAT('%', :searchText, '%'))
           OR p.familyContactPhone LIKE CONCAT('%', :searchText, '%'))
        """)
    Page<Patient> searchPatients(@Param("staffID") Integer staffID, @Param("searchText") String searchText, Pageable pageable);
}
