package com.ecoshop.controller;

import com.ecoshop.dto.CarbonCalculateRequest;
import com.ecoshop.service.CarbonCalculatorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/carbon")
@RequiredArgsConstructor
public class CarbonCalculatorController {

    private final CarbonCalculatorService carbonCalculatorService;

    /**
     * POST /api/carbon/calculate
     * Calculate the carbon footprint for a product based on weight and material.
     * Formula: C = (weight × materialFactor) + 0.2 (packaging baseline)
     */
    @PostMapping("/calculate")
    public ResponseEntity<Map<String, Object>> calculateFootprint(
            @Valid @RequestBody CarbonCalculateRequest request) {

        Double result = carbonCalculatorService.calculateProductScore(
                request.getWeight(),
                request.getMaterial()
        );

        return ResponseEntity.ok(Map.of(
                "carbonScore", result,
                "weight", request.getWeight(),
                "material", request.getMaterial(),
                "unit", "kg CO₂"
        ));
    }

    /** GET /api/carbon/materials – list supported materials and their factors */
    @GetMapping("/materials")
    public ResponseEntity<Map<String, Double>> getSupportedMaterials() {
        return ResponseEntity.ok(carbonCalculatorService.getSupportedMaterials());
    }
}
