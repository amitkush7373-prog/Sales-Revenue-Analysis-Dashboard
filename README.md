# Sales & Revenue Analysis Dashboard

An interactive, executive-grade **Sales & Revenue Analysis Dashboard** engineered to ingest commercial transaction data, calculate key business KPIs, visualize multi-dimensional sales dynamics, and generate automated, algorithmic business intelligence insights.

---

## 🌟 Executive Overview & Key Features

### 1. 📊 Real-Time Dynamic KPI Engine
- **Total Gross Revenue**: Period gross commercial revenue with dynamic period-over-period trend indicators.
- **Total Orders & Completed Transactions**: Total transaction volume count.
- **Average Order Value (AOV)**: Calculated dynamically via $\text{AOV} = \frac{\text{Total Revenue}}{\text{Total Orders}}$.
- **Total Units Shipped**: Aggregate sales quantity volume.
- **Top-Performing Product**: Real-time identification of highest revenue catalog item.
- **Gross Profit Margin (%)**: Calculated via $\text{Margin} = \frac{\text{Revenue} - \text{Cost}}{\text{Revenue}} \times 100$.

### 2. 📂 Universal File Importer (CSV & Excel)
- **Multi-Format Support**: Drag-and-drop or click to upload `.csv`, `.xlsx`, and `.xls` files.
- **Intelligent Schema Auto-Mapping**: Automatically detects variable column naming formats (e.g. `Txn Date`, `Purch Date`, `Item Description`, `Product Name`, `Dept`, `Territory`, `Seller`, `Qty`, `Volume`, `Disc %`, `Item Price`, `Line Total`).
- **Dynamic Fallback Calculations**: If revenue is omitted, computes $\text{Revenue} = \text{Quantity} \times \text{Unit Price} \times (1 - \text{Discount})$.
- **Built-in Sample Datasets**: Pre-loaded with 520+ enterprise transactions spanning 2024–2025 across 4 global regions, 5 product categories, and 8 sales representatives.
- **Instant Template Downloader**: Download a pre-formatted sample CSV template directly from the upload modal.

### 3. 🎯 Multi-Dimensional Slicers & Interactive Filters
- **Date Presets & Range Picker**: All Time, Last 30 Days, Last 90 Days, This Year, Last Year, and Custom Date Range picker.
- **Category, Region, Product & Salesperson Slicers**: Multi-select popover filters with search and checkmark selection.
- **Global Search**: Instant text filtering matching order IDs, client names, products, categories, reps, and regions.
- **Active Filter Pills**: Dynamic indicator badges with one-click individual removals and a master **Reset Filters** button.

### 4. 📈 Interactive Analytics Views & Charts
1. **Executive Overview (Cockpit)**: High-level summary with KPI grid, Revenue area trend chart, Category contribution donut chart, Regional market share, and Top 5 leaderboard.
2. **Sales & Revenue Trends**: Time-series drilldown with granularity toggles (**Daily**, **Weekly**, **Monthly**, **Quarterly**, **Yearly**) and display modes (**Combined Revenue & Profit**, **Cumulative Revenue Curve**, **Period Growth Rate %**, **AOV Trend**).
3. **Category & Regional Analysis**: Category revenue and margin comparisons, regional performance matrix, and cross-dimensional stacked category-by-region charts.
4. **Product Performance & Pareto Analysis**: Top 10/20 product ranking with Pareto 80/20 cumulative share curve, sorting by Revenue, Volume, Profit, or Orders.
5. **Sales Team & Customer Segments**: Sales representative leaderboard, deals closed, customer tier distribution (Enterprise, Mid-Market, SMB), and payment channel shares.
6. **AI Business Insights Suite**: Algorithmic Commercial Health Score (A+ to C), Executive Drivers, Growth Opportunities, Risk Warnings, and Actionable Recommendations.
7. **Raw Data Explorer**: Paginated data grid (10, 25, 50, 100 rows/page) with multi-column sorting, search, CSV export, and record detail inspection modal.

### 5. 📑 Executive Reporting & Export
- **Executive PDF Briefing**: One-click downloadable multi-page executive briefing generated via `jspdf` and `jspdf-autotable`.
- **Multi-Tab Excel Workbook**: Generates formatted `.xlsx` containing an **Executive Summary** tab and a **Transactions** tab.
- **Clean CSV Export**: Export active filtered datasets instantly.

### 6. 🎨 UI/UX & Design System
- **Modern Dark & Light Mode**: Seamless theme toggle with persistent storage in `localStorage`.
- **Multi-Currency Support**: Switch display formatting between USD (`$`), EUR (`€`), GBP (`£`), INR (`₹`), JPY (`¥`), CAD (`C$`), and AUD (`A$`).
- **Responsive Layout**: Designed for mobile, tablet, laptop, and ultra-wide desktop viewports.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/) + [Vite 8](https://vite.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) with Glassmorphism & Custom Themes |
| **Charts & Visualizations** | [Recharts](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Spreadsheet & CSV Parsing** | [SheetJS (xlsx)](https://sheetjs.com/) + [PapaParse](https://www.papaparse.com/) |
| **Document Generation** | [jsPDF](https://github.com/parallax/jsPDF) + [jspdf-autotable](https://github.com/simonbengtsson/jsPDF-AutoTable) |
| **Micro-Interactions** | [canvas-confetti](https://www.kirilv.com/canvas-confetti/) |

---

## 🚀 Getting Started Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.0 or higher recommended)
- `npm` or `yarn`

### Installation

1. Clone or open the project folder in your terminal:
   ```bash
   cd "c:/Users/amitk/OneDrive/Desktop/ai project"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000/
   ```

### Production Build
To create a production-optimized build:
```bash
npm run build
```
To preview the production build locally:
```bash
npm run preview
```

### Automated Engine Verification
Run the calculation verification test suite:
```bash
node test-dashboard-engine.js
```

---

## 📁 Project Architecture & File Structure

```
├── public/                     # Public static assets & favicon
├── src/
│   ├── components/             # Reusable UI & Modal components
│   │   ├── Header.jsx          # Header with title, currency, dataset status, theme toggle
│   │   ├── Sidebar.jsx         # Collapsible navigation drawer with metrics
│   │   ├── FilterPanel.jsx     # Interactive slicers bar with date & multi-select popovers
│   │   ├── KPICard.jsx         # Visual KPI card with icons, trends, and glowing borders
│   │   ├── EmptyState.jsx      # Zero-state placeholder with guided upload buttons
│   │   ├── FileUploaderModal.jsx # Drag-and-drop CSV/Excel importer with schema preview
│   │   └── ReportExportModal.jsx # PDF briefing and multi-tab Excel export dialog
│   ├── data/
│   │   └── sampleDatasets.js   # 520+ record realistic enterprise generator & CSV template
│   ├── hooks/
│   │   ├── useDashboardData.js # Centralized state, filter constraints & memoized metrics
│   │   └── useTheme.js         # Dark/Light mode manager synced with localStorage
│   ├── utils/
│   │   ├── dataProcessor.js    # Schema normalizer, date parsing, and aggregation pipelines
│   │   └── insightsEngine.js   # AI-style automated insights, health scoring, and risk alerts
│   ├── views/                  # Main dashboard page modules
│   │   ├── OverviewView.jsx    # Executive overview cockpit with KPIs & main charts
│   │   ├── SalesRevenueView.jsx # Time-series analysis with granularity controls & ledger
│   │   ├── CategoryRegionalView.jsx # Category & territory breakdowns + stacked matrix
│   │   ├── ProductPerformanceView.jsx # Product ranking table & Pareto 80/20 distribution
│   │   ├── SalesTeamView.jsx   # Sales rep leaderboard, segments & payment methods
│   │   ├── InsightsView.jsx    # Categorized AI business intelligence & recommendations
│   │   └── DataExplorerView.jsx # Full-featured searchable, sortable data table
│   ├── App.jsx                 # Main application coordinator
│   ├── index.css               # Tailwind CSS tokens, glassmorphism, and custom scrollbars
│   └── main.jsx                # React root mount entrypoint
├── index.html                  # HTML5 shell with Google Fonts & metadata
├── package.json                # Project dependencies and script declarations
├── test-dashboard-engine.js    # Automated node verification script
├── vite.config.js              # Vite bundler configuration with Tailwind v4
└── README.md                   # Complete project documentation
```

---

## 📋 Expected Data Format (CSV / Excel)

The dashboard intelligently maps column variations. For optimal recognition, your file may include:

| Expected Field | Recognized Column Aliases | Example Value |
|---|---|---|
| **Order ID** | `Order ID`, `OrderNo`, `Transaction ID`, `Invoice No` | `ORD-2024-1001` |
| **Order Date** | `Order Date`, `Date`, `Transaction Date`, `Purch Date` | `2024-01-15` or `15/01/2024` |
| **Customer** | `Customer`, `Customer Name`, `Account Name`, `Client` | `Acme Global Corp` |
| **Product** | `Product`, `Product Name`, `Item Description`, `SKU` | `Quantum Ultra Laptop` |
| **Category** | `Category`, `Product Category`, `Dept`, `Department` | `Electronics` |
| **Region** | `Region`, `Sales Territory`, `Zone`, `Area`, `Market` | `North America` |
| **Salesperson** | `Salesperson`, `Sales Rep`, `Representative`, `Seller` | `Sarah Jenkins` |
| **Quantity** | `Quantity`, `Qty`, `Units`, `Volume`, `Count` | `5` |
| **Unit Price** | `Unit Price`, `Item Price`, `Price`, `Rate` | `1899.00` |
| **Discount** | `Discount`, `Disc`, `Discount %`, `Disc Rate` | `0.05` or `5%` |
| **Revenue** | `Revenue`, `Sales`, `Total Amount`, `Line Total` | `9020.25` *(or auto-calculated)* |
| **Payment Method** | `Payment Method`, `Payment Type`, `Pay Mode` | `Wire Transfer` |
| **Status** | `Status`, `Order Status`, `Fulfillment` | `Completed` |

---

## 🧮 Mathematical Calculations & Formulas

- **Gross Revenue**:
  $$\text{Revenue} = \text{Quantity} \times \text{Unit Price} \times (1 - \text{Discount})$$
- **Average Order Value (AOV)**:
  $$\text{AOV} = \frac{\sum \text{Revenue}}{\text{Total Orders}}$$
- **Average Selling Price (ASP)**:
  $$\text{ASP} = \frac{\sum \text{Revenue}}{\sum \text{Quantity}}$$
- **Gross Profit**:
  $$\text{Profit} = \text{Revenue} - \text{Cost}$$
- **Gross Profit Margin (%)**:
  $$\text{Margin \%} = \left(\frac{\text{Profit}}{\text{Revenue}}\right) \times 100$$
- **Period-over-Period Growth Rate (%)**:
  $$\text{Growth \%} = \left(\frac{\text{Revenue}_{\text{Current}} - \text{Revenue}_{\text{Previous}}}{\text{Revenue}_{\text{Previous}}}\right) \times 100$$
- **Pareto Cumulative Share (%)**:
  $$\text{Cumulative Share \%}_k = \left(\frac{\sum_{i=1}^k \text{Revenue}_i}{\sum_{\text{all}} \text{Revenue}}\right) \times 100$$

---

## 🎓 Academic Submission & Demonstration Notes
- **Zero-Setup Demo**: The application comes pre-packaged with realistic data so reviewers can immediately interact with charts, slicers, and exports without needing to search for an external file.
- **Tested Edge Cases**: Verified for empty datasets, single transactions, corrupted date strings, non-standard column headers, and currency format switches.
- **Production-Ready**: High-speed client-side calculations with memoized data pipelines guarantee instant UI responsiveness across datasets with hundreds or thousands of rows.

---

## 📄 License
This project is developed as an open-source analytics dashboard for educational and business evaluation purposes.
