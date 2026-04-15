package com.ecoshop.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Double price;

    @Column(length = 500)
    private String imageUrl;

    @Column(length = 50)
    private String category;

    /** Eco-friendliness rating from 1 (worst) to 5 (best). */
    @Column(nullable = false)
    private Integer ecoRating;

    /** Carbon footprint in kg CO₂-equivalent per unit (auto-calculated). */
    @Column(nullable = false)
    private Double carbonFootprintKg;

    /** Product weight in kg – used for carbon calculation. */
    private Double weight;

    /** Material type – used for carbon calculation (e.g., PLASTIC, BAMBOO). */
    @Column(length = 50)
    private String material;

    @Column(nullable = false)
    private Boolean isEcoFriendly;

    @Builder.Default
    private Boolean isCertified = false;

    private Long sellerId;

    @Transient
    private String storeName;

    @Transient
    @Builder.Default
    private Boolean isSellerVerified = false;

    @Column(nullable = false)
    private Integer stock;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
