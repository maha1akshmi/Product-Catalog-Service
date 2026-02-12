package com.example.demo.config;

import com.example.demo.entity.Product;
import com.example.demo.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeProducts(ProductRepository productRepository) {
        return args -> {

            if (productRepository.count() == 0) {
                log.info("Initializing sample product data...");

                List<Product> products = Arrays.asList(

                        Product.builder()
                                .name("iPhone 15 Pro")
                                .description("Latest Apple smartphone with A17 Pro chip")
                                .price(new BigDecimal("999.99"))
                                .category("ELECTRONICS")
                                .brand("Apple")
                                .stockQuantity(50)
                                .imageUrl("https://example.com/iphone15.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Samsung Galaxy S24")
                                .description("Flagship Android phone with AI features")
                                .price(new BigDecimal("899.99"))
                                .category("ELECTRONICS")
                                .brand("Samsung")
                                .stockQuantity(75)
                                .imageUrl("https://example.com/galaxy-s24.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("MacBook Air M3")
                                .description("Lightweight laptop with M3 chip")
                                .price(new BigDecimal("1199.99"))
                                .category("ELECTRONICS")
                                .brand("Apple")
                                .stockQuantity(30)
                                .imageUrl("https://example.com/macbook.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Nike Air Max")
                                .description("Comfortable running shoes")
                                .price(new BigDecimal("129.99"))
                                .category("CLOTHING")
                                .brand("Nike")
                                .stockQuantity(100)
                                .imageUrl("https://example.com/nike.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Atomic Habits Book")
                                .description("Best-selling self-help book by James Clear")
                                .price(new BigDecimal("16.99"))
                                .category("BOOKS")
                                .brand("Penguin")
                                .stockQuantity(200)
                                .imageUrl("https://example.com/atomic-habits.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Sony WH-1000XM5")
                                .description("Premium noise-cancelling headphones")
                                .price(new BigDecimal("399.99"))
                                .category("ELECTRONICS")
                                .brand("Sony")
                                .stockQuantity(45)
                                .imageUrl("https://example.com/sony-headphones.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Levi's 501 Jeans")
                                .description("Classic straight-fit denim jeans")
                                .price(new BigDecimal("69.99"))
                                .category("CLOTHING")
                                .brand("Levi's")
                                .stockQuantity(150)
                                .imageUrl("https://example.com/levis.jpg")
                                .active(true)
                                .build(),

                        Product.builder()
                                .name("Kindle Paperwhite")
                                .description("Waterproof e-reader with 6.8 display")
                                .price(new BigDecimal("139.99"))
                                .category("ELECTRONICS")
                                .brand("Amazon")
                                .stockQuantity(80)
                                .imageUrl("https://example.com/kindle.jpg")
                                .active(true)
                                .build()
                );

                productRepository.saveAll(products);
                log.info("Sample product data initialized: {} products", products.size());
            } else {
                log.info("Product data already exists, skipping initialization");
            }
        };
    }
}
