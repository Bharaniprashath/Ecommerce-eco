# Requirements Document

## Introduction

The ProductComparison feature provides a side-by-side comparison UI for two eco-friendly products in the EcoBazaarX platform. It allows shoppers to evaluate products across four key metrics — Price, Material, Carbon Score, and Rating — with visual highlights indicating the "winner" in each comparable metric. The component is self-contained with mock data, uses Lucide-React icons, and is styled with vanilla CSS following the platform's eco-theme.

## Glossary

- **ProductComparison**: The React component that renders the side-by-side comparison table.
- **Comparison_Grid**: The two-column table layout displaying product metrics side by side.
- **Metric_Row**: A single row in the Comparison_Grid representing one product attribute.
- **Winner**: The product with the more favorable value for a given metric (lower price, lower carbon score, higher rating).
- **Carbon_Score**: A numerical value representing the product's carbon footprint in kg CO2.
- **Rating**: A numerical star rating out of 5.
- **Eco_Theme**: The visual style using white/light gray backgrounds with Deep Emerald Green (#2e7d32) for highlights.

## Requirements

### Requirement 1: Comparison Grid Layout

**User Story:** As a shopper, I want to see two products displayed side by side, so that I can quickly compare them at a glance.

#### Acceptance Criteria

1. THE ProductComparison SHALL render a Comparison_Grid with exactly two product columns.
2. THE ProductComparison SHALL display a product name header above each product column.
3. THE Comparison_Grid SHALL include exactly four Metric_Rows: Price, Material, Carbon Score, and Rating.
4. WHEN the viewport width is below 600px, THE Comparison_Grid SHALL stack the product columns vertically.

---

### Requirement 2: Metric Row Content

**User Story:** As a shopper, I want each metric row to show a labeled icon and the product values, so that I can understand what is being compared.

#### Acceptance Criteria

1. THE Price Metric_Row SHALL display an IndianRupee icon from lucide-react as the row label and the price value for each product.
2. THE Material Metric_Row SHALL display a Layers icon from lucide-react as the row label and the material description for each product.
3. THE Carbon Score Metric_Row SHALL display a Leaf icon from lucide-react as the row label and the carbon score value suffixed with "kg CO2" for each product.
4. THE Rating Metric_Row SHALL display a Star icon from lucide-react as the row label and the rating value suffixed with "/ 5" for each product.

---

### Requirement 3: Winner Highlighting

**User Story:** As a shopper, I want the better value in each comparable metric to be visually highlighted, so that I can identify the superior product at a glance.

#### Acceptance Criteria

1. WHEN productA has a lower price than productB, THE ProductComparison SHALL apply a winner highlight style to productA's price cell.
2. WHEN productB has a lower price than productA, THE ProductComparison SHALL apply a winner highlight style to productB's price cell.
3. WHEN productA has a lower Carbon_Score than productB, THE ProductComparison SHALL apply a winner highlight style to productA's carbon score cell.
4. WHEN productB has a lower Carbon_Score than productA, THE ProductComparison SHALL apply a winner highlight style to productB's carbon score cell.
5. WHEN productA has a higher Rating than productB, THE ProductComparison SHALL apply a winner highlight style to productA's rating cell.
6. WHEN productB has a higher Rating than productA, THE ProductComparison SHALL apply a winner highlight style to productB's rating cell.
7. THE winner highlight style SHALL use Deep Emerald Green (#2e7d32) as the accent color.

---

### Requirement 4: Styling and Theming

**User Story:** As a developer, I want the component styled with vanilla CSS in a separate file, so that it integrates cleanly without Tailwind dependencies.

#### Acceptance Criteria

1. THE ProductComparison SHALL import styles exclusively from a co-located ProductComparison.css file.
2. THE ProductComparison.css SHALL NOT contain any Tailwind utility classes.
3. THE ProductComparison.css SHALL use white or light gray (#f5f5f5 or similar) as the background color for the Comparison_Grid.
4. THE ProductComparison.css SHALL use Deep Emerald Green (#2e7d32) for winner highlight backgrounds and accent elements.
5. THE ProductComparison.css SHALL include a responsive media query that stacks columns on screens narrower than 600px.

---

### Requirement 5: Mock Data

**User Story:** As a developer, I want the component to include built-in mock data, so that it renders immediately without requiring external data sources.

#### Acceptance Criteria

1. THE ProductComparison SHALL define mock data for productA with name, price, material, carbonScore, and rating fields.
2. THE ProductComparison SHALL define mock data for productB with name, price, material, carbonScore, and rating fields.
3. WHEN the component is rendered without any props, THE ProductComparison SHALL display the mock data for both products.
