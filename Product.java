package org.example.springbootfinalwebapplication.entity;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", columnDefinition = "MEDIUMINT", nullable = false)
    private Integer id;
    @Column(name = "description", nullable = false)
    private String description;
    @Column(name = "title", length = 100, nullable = false)
    private String title;

    @ManyToOne
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @JoinColumn(name = "category_id")
    private Category category;
    @Column(name = "type_id", columnDefinition = "SMALLINT", nullable = false)
    private Integer typeId;
    @Column(name = "vendor_id", columnDefinition = "SMALLINT", nullable = false)
    private Integer vendorId;
    @Column(name = "group_by_id", columnDefinition = "SMALLINT", nullable = false)
    private Integer groupById;
    @Column(name = "is_weighed", columnDefinition = "TINYINT(1)", nullable = false)
    private Boolean isWeighed;
    @Column(name = "measure", nullable = false)
    private String measure;
    @Column(name = "is_deactivated", columnDefinition = "TINYINT(1)", nullable = false)
    private Boolean isDeactivated;
    // controller writes into variants automatically.
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Variant> variants;


}