package com.navcare.dto;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.navcare.model.PatientCondition;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Used for create, update, get-by-id and the list, same as StaffDTO. */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PatientDTO {

    private Long id;

    @NotBlank(message = "Patient name is required")
    private String patientName;

    @Pattern(regexp = "^$|^\\d{10}$", message = "Phone number must have a 10 digit number")
    private String phoneNumber; // optional

    @NotNull(message = "Age is required")
    @Min(value = 0, message = "Age cannot be negative")
    @Max(value = 130, message = "Enter a valid age")
    private Integer age;

    @NotBlank(message = "Gender is required")
    private String gender;

    private String ward;

    private String bedNumber;

    @NotNull(message = "Condition is required")
    private PatientCondition currentCondition;

    private boolean surgeryRequired;

    private String injuryDescription;

    @NotBlank(message = "Family contact name is required")
    private String familyContactName;

    @NotBlank(message = "Family contact phone is required")
    @Pattern(regexp = "^\\d{10}$", message = "Family contact phone must have a 10 digit number")
    private String familyContactPhone;

    @NotBlank(message = "Family email is required")
    @Email(message = "Enter a valid family email address")
    @Size(max = 254, message = "Family email must not exceed 254 characters")
    private String familyEmail;

    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    private String branchName; // optional

    @Size(max = 2000, message = "Navigation link is too long")
    @Pattern(regexp = "^$|^https?://\\S+$", message = "Navigation link must be a valid http(s) link")
    private String navigationLink; // optional

    @NotNull(message = "Staff ID is required")
    private Integer staffID;

    @JsonFormat(pattern = "dd/MM/yyyy HH:mm")
    private Date admittedAt;
}
