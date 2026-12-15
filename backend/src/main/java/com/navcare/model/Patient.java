package com.navcare.model;

import java.util.Date;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "patients")
@Data
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Columns are nullable in the DB so ddl-auto can add them to an existing table;
    // PatientDTO makes the important ones required.
    private String patientName;

    private String phoneNumber; // patient's own phone, optional (may be unconscious on arrival)

    private Integer age;

    private String gender;

    private String ward;

    private String bedNumber;

    @Enumerated(EnumType.STRING)
    private PatientCondition currentCondition;

    private Boolean surgeryRequired;

    @Column(length = 1000)
    private String injuryDescription;

    private String familyContactName;

    private String familyContactPhone;

    private String familyEmail;

    private String hospitalName;

    private String branchName; // optional

    // Google Maps link to the exact branch, so the family reaches the right place.
    @Column(length = 2000)
    private String navigationLink;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.PATIENT;

    // The staff member who registered this patient (same idea as Staff -> Admin).
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id")
    private Staff staff;

    private Date admittedAt;
}
