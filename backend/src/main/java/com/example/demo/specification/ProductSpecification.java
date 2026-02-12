package com.example.demo.specification;

import com.example.demo.entity.Product;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public class ProductSpecification {
    
    public static Specification<Product> hasName(String name) {
        return (root, query, criteriaBuilder) -> 
            name == null ? null : 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), 
                               "%" + name.toLowerCase() + "%");
    }
    
    public static Specification<Product> hasCategory(String category) {
        return (root, query, criteriaBuilder) -> 
            category == null ? null : 
            criteriaBuilder.equal(root.get("category"), category);
    }
    
    public static Specification<Product> hasBrand(String brand) {
        return (root, query, criteriaBuilder) -> 
            brand == null ? null : 
            criteriaBuilder.equal(root.get("brand"), brand);
    }
    
    public static Specification<Product> priceGreaterThan(BigDecimal minPrice) {
        return (root, query, criteriaBuilder) -> 
            minPrice == null ? null : 
            criteriaBuilder.greaterThanOrEqualTo(root.get("price"), minPrice);
    }
    
    public static Specification<Product> priceLessThan(BigDecimal maxPrice) {
        return (root, query, criteriaBuilder) -> 
            maxPrice == null ? null : 
            criteriaBuilder.lessThanOrEqualTo(root.get("price"), maxPrice);
    }
    
    public static Specification<Product> isActive() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(root.get("active"), true);
    }
}