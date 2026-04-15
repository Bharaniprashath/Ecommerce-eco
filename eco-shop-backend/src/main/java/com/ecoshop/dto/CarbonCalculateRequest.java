package com.ecoshop.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CarbonCalculateRequest {

    @Min(value = 0, message = "Weight must be non-negative")
    private double weight;

    @NotBlank(message = "Material is required")
    private String material;
}
