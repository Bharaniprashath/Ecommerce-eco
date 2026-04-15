package com.ecoshop.service;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

/**
 * Carbon Footprint Calculator Service.
 *
 * Formula:  C = (w × e) + b
 *   w = Product Weight (kg)
 *   e = Material Emission Factor (kg CO₂ per kg of material)
 *   b = Packaging / Base Shipping Constant (0.2 kg CO₂ flat baseline)
 *
 * This service is injected into ProductService and automatically called
 * whenever a seller creates or updates a product. The calculated carbon
 * score is stored on the Product entity's `carbonFootprintKg` field.
 */
@Service
public class CarbonCalculatorService {

    /** Material emission factors in kg CO₂ per kg of material */
    private static final Map<String, Double> MATERIAL_EMISSION_FACTORS = Map.of(
            "PLASTIC", 6.0,
            "ORGANIC_COTTON", 2.3,
            "RECYCLED_STEEL", 1.9,
            "BAMBOO", 0.5,
            "WOOD", 0.8
    );

    /** Default factor used when the material is not in the map */
    private static final double DEFAULT_FACTOR = 3.0;

    /** Packaging / base shipping constant (kg CO₂) */
    private static final double PACKAGING_BASELINE = 0.2;

    /**
     * Calculate the carbon footprint for a product based on its weight and material.
     *
     * @param weight   Product weight in kg
     * @param material Material type (if not in the map, DEFAULT_FACTOR is used)
     * @return Carbon footprint in kg CO₂, rounded to 2 decimal places
     */
    public Double calculateProductScore(double weight, String material) {
        String key = material != null ? material.toUpperCase().trim() : "";
        double emissionFactor = MATERIAL_EMISSION_FACTORS.getOrDefault(key, DEFAULT_FACTOR);

        double footprint = (weight * emissionFactor) + PACKAGING_BASELINE;

        return BigDecimal.valueOf(footprint)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    /** Expose the supported materials for the frontend */
    public Map<String, Double> getSupportedMaterials() {
        return MATERIAL_EMISSION_FACTORS;
    }
}
