package com.navcare.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.navcare.dto.ApiResponse;

/**
 * Turns @Valid failures into our normal ApiResponse, e.g.
 * { "message": "Name is required", "success": false, "httpCode": 400 }
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
            .findFirst()
            .map(error -> error.getDefaultMessage())
            .orElse("Invalid request");

        ApiResponse<Void> response = new ApiResponse<>(message, null, HttpStatus.BAD_REQUEST.value(), false);
        return ResponseEntity.badRequest().body(response);
    }
}
