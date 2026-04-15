package com.ecoshop.service;

import com.ecoshop.dto.ProductRequest;
import com.ecoshop.model.Product;
import com.ecoshop.model.User;
import com.ecoshop.repository.ProductRepository;
import com.ecoshop.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    /**
     * CarbonCalculatorService is injected here and called automatically
     * inside createProduct() and updateProduct() to compute the carbon
     * footprint from the product's weight and material before saving.
     */
    private final CarbonCalculatorService carbonCalculatorService;

    private Product populateSellerInfo(Product product) {
        if (product.getSellerId() != null) {
            userRepository.findById(product.getSellerId()).ifPresent(user -> {
                product.setStoreName(user.getFullName() != null && !user.getFullName().isBlank() ? user.getFullName() : user.getUsername());
                product.setIsSellerVerified(user.getIsVerified() != null ? user.getIsVerified() : false);
            });
        }
        return product;
    }

    private List<Product> populateSellerInfo(List<Product> products) {
        Set<Long> sellerIds = products.stream()
                .map(Product::getSellerId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<Long, User> sellers = userRepository.findAllById(sellerIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));

        for (Product p : products) {
            if (p.getSellerId() != null && sellers.containsKey(p.getSellerId())) {
                User u = sellers.get(p.getSellerId());
                p.setStoreName(u.getFullName() != null && !u.getFullName().isBlank() ? u.getFullName() : u.getUsername());
                p.setIsSellerVerified(u.getIsVerified() != null ? u.getIsVerified() : false);
            }
        }
        return products;
    }

    public List<Product> getFilteredProducts(String search, String category, Boolean ecoFriendly, Long sellerId, String sortBy) {
        org.springframework.data.domain.Sort sort = org.springframework.data.domain.Sort.unsorted();
        if ("price_asc".equals(sortBy)) {
            sort = org.springframework.data.domain.Sort.by("price").ascending();
        } else if ("price_desc".equals(sortBy)) {
            sort = org.springframework.data.domain.Sort.by("price").descending();
        }
        return populateSellerInfo(productRepository.searchProductsWithFilters(search, category, ecoFriendly, sellerId, sort));
    }

    public Product getProductById(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        return populateSellerInfo(p);
    }

    public List<Product> getGreenerAlternatives(Long productId) {
        Product product = getProductById(productId);
        List<Product> alternatives = productRepository.findGreenerAlternatives(
                product.getCategory(), productId, product.getCarbonFootprintKg());
        return populateSellerInfo(alternatives.stream().limit(4).toList());
    }

    public Product createProduct(ProductRequest request, Long sellerId) {
        // Auto-calculate carbon footprint if weight and material are provided
        Double carbonFootprint = calculateCarbonOrFallback(
                request.getWeight(), request.getMaterial(), request.getCarbonFootprintKg());

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .category(request.getCategory())
                .ecoRating(request.getEcoRating())
                .carbonFootprintKg(carbonFootprint)
                .weight(request.getWeight())
                .material(request.getMaterial())
                .isEcoFriendly(request.getIsEcoFriendly() != null ? request.getIsEcoFriendly() : request.getEcoRating() >= 4)
                .sellerId(sellerId)
                .stock(request.getStock())
                .build();
        return populateSellerInfo(productRepository.save(product));
    }

    public Product updateProduct(Long id, ProductRequest request, Long sellerId, String role) {
        Product product = getProductById(id);
        if (!"ADMIN".equals(role) && !product.getSellerId().equals(sellerId)) {
            throw new AccessDeniedException("You can only update your own products");
        }
        boolean imageChanged = request.getImageUrl() != null && !request.getImageUrl().equals(product.getImageUrl());
        boolean priceChanged = !request.getPrice().equals(product.getPrice());
        
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        if (request.getImageUrl() != null) {
            product.setImageUrl(request.getImageUrl());
        }
        product.setCategory(request.getCategory());
        product.setEcoRating(request.getEcoRating());

        // Auto-recalculate carbon footprint if weight/material changed
        Double carbonFootprint = calculateCarbonOrFallback(
                request.getWeight(), request.getMaterial(), request.getCarbonFootprintKg());
        product.setCarbonFootprintKg(carbonFootprint);
        product.setWeight(request.getWeight());
        product.setMaterial(request.getMaterial());

        product.setIsEcoFriendly(request.getIsEcoFriendly() != null ? request.getIsEcoFriendly() : request.getEcoRating() >= 4);
        product.setStock(request.getStock());
        
        Product updated = populateSellerInfo(productRepository.save(product));
        
        // Notification logic
        if ("ADMIN".equals(role) && !product.getSellerId().equals(sellerId)) {
            notificationService.createNotification(product.getSellerId(), "Admin updated your product '" + product.getName() + "'.", "PRODUCT_EDIT");
        } else if ("SELLER".equals(role)) {
            // Find admin user(s) - simplified: assuming first admin or querying admins
            userRepository.findAll().stream().filter(u -> "ADMIN".equals(u.getRole().name())).forEach(admin -> {
                String changes = "Seller " + sellerId + " updated product '" + product.getName() + "'.";
                if (priceChanged) changes += " Price changed.";
                if (imageChanged) changes += " Image updated.";
                notificationService.createNotification(admin.getId(), changes, "PRODUCT_EDIT");
            });
        }
        
        return updated;
    }

    public void deleteProduct(Long id, Long sellerId, String role) {
        Product product = getProductById(id);
        if (!"ADMIN".equals(role) && !product.getSellerId().equals(sellerId)) {
            throw new AccessDeniedException("You can only delete your own products");
        }
        productRepository.deleteById(id);
        
        if ("ADMIN".equals(role) && !product.getSellerId().equals(sellerId)) {
             notificationService.createNotification(product.getSellerId(), "Your product '" + product.getName() + "' was deleted by an admin.", "PRODUCT_DELETE");
        }
    }

    /**
     * If weight and material are provided, calculate carbon footprint automatically.
     * Otherwise, fall back to the manually-specified value (or 0.0 if nothing given).
     */
    private Double calculateCarbonOrFallback(Double weight, String material, Double manual) {
        if (weight != null && weight > 0 && material != null && !material.isBlank()) {
            return carbonCalculatorService.calculateProductScore(weight, material);
        }
        return manual != null ? manual : 0.0;
    }

}
