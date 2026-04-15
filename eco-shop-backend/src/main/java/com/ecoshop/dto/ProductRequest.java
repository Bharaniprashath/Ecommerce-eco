package com.ecoshop.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ProductRequest {
    @NotBlank(message = "Product name is required")
    private String name;

    private String description;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private Double price;

    private String imageUrl;
    private String category;

    @NotNull(message = "Eco rating is required")
    @Min(1) @Max(5)
    private Integer ecoRating;

    /**
     * Carbon footprint is now AUTO-CALCULATED from weight + material.
     * If provided, it will be overridden by the calculated value.
     * Kept nullable so the frontend doesn't need to send it.
     */
    private Double carbonFootprintKg;

    /** Product weight in kg – required for carbon calculation */
    private Double weight;

    /** Material type (e.g., PLASTIC, ORGANIC_COTTON, BAMBOO, WOOD, RECYCLED_STEEL) */
    private String material;

    private Boolean isEcoFriendly;

    @NotNull(message = "Stock is required")
    @PositiveOrZero
    private Integer stock;
}
