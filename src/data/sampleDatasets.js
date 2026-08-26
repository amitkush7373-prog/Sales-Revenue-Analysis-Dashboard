/**
 * Sample Datasets and Template Generators for Sales & Revenue Analysis Dashboard
 */

// Products catalog for generating realistic demo data
const PRODUCTS = [
  { name: 'Quantum Ultra Laptop 16"', category: 'Electronics', unitPrice: 1899, unitCost: 1250 },
  { name: 'CloudSync Enterprise Pro (1-Yr)', category: 'Software & SaaS', unitPrice: 2400, unitCost: 350 },
  { name: 'UltraWide 34" 4K Curved Monitor', category: 'Electronics', unitPrice: 850, unitCost: 520 },
  { name: 'AI Business Analytics Suite', category: 'Software & SaaS', unitPrice: 3200, unitCost: 450 },
  { name: 'ErgoFlex Executive Chair', category: 'Furniture', unitPrice: 580, unitCost: 290 },
  { name: 'AeroDesk Electric Standing Desk', category: 'Furniture', unitPrice: 920, unitCost: 480 },
  { name: 'SecureAuth Enterprise Gateway', category: 'Office Hardware', unitPrice: 1450, unitCost: 890 },
  { name: 'OmniStream 4K Conference Camera', category: 'Office Hardware', unitPrice: 650, unitCost: 340 },
  { name: 'Pro Wireless ANC Headset', category: 'Electronics', unitPrice: 280, unitCost: 130 },
  { name: 'DevOps Automated Cloud Server', category: 'Software & SaaS', unitPrice: 4800, unitCost: 900 },
  { name: 'Precision Graphics Tablet Pro', category: 'Electronics', unitPrice: 499, unitCost: 260 },
  { name: 'CyberShield Endpoint Security (1-Yr)', category: 'Software & SaaS', unitPrice: 1200, unitCost: 180 },
  { name: 'ComfortMesh Task Stool', category: 'Furniture', unitPrice: 310, unitCost: 155 },
  { name: 'High-Speed Thermal Receipt Printer', category: 'Office Hardware', unitPrice: 240, unitCost: 110 },
  { name: 'Acoustic Soundproofing Partition', category: 'Furniture', unitPrice: 420, unitCost: 190 },
  { name: 'Custom Branded Corporate Apparel Pack', category: 'Apparel & Merch', unitPrice: 150, unitCost: 65 },
  { name: 'SmartHub Dual USB-C Docking Station', category: 'Office Hardware', unitPrice: 195, unitCost: 85 },
  { name: 'Executive Leather Tech Organizer', category: 'Apparel & Merch', unitPrice: 110, unitCost: 40 },
  { name: 'Compact Mesh Network Extender (3-Pk)', category: 'Office Hardware', unitPrice: 340, unitCost: 175 },
  { name: 'Team Productivity SaaS Seat (Annual)', category: 'Software & SaaS', unitPrice: 600, unitCost: 80 }
];

const SALES_REPS = [
  { name: 'Sarah Jenkins', region: 'North America' },
  { name: 'Michael Chen', region: 'Asia Pacific' },
  { name: 'Emily Rodriguez', region: 'North America' },
  { name: 'David Kim', region: 'Asia Pacific' },
  { name: 'Marcus Vance', region: 'Europe' },
  { name: 'Olivia Taylor', region: 'Europe' },
  { name: 'Alex Rivera', region: 'Latin America' },
  { name: 'Sophia Martinez', region: 'Latin America' }
];

const CUSTOMERS = [
  { name: 'Acme Global Corp', segment: 'Enterprise', country: 'United States' },
  { name: 'Apex Synergy Group', segment: 'Enterprise', country: 'Germany' },
  { name: 'BlueWave Technologies', segment: 'Mid-Market', country: 'United Kingdom' },
  { name: 'Nexus Dynamics Ltd', segment: 'Enterprise', country: 'Japan' },
  { name: 'Vertex BioLabs', segment: 'Mid-Market', country: 'Canada' },
  { name: 'Starlight Media Studios', segment: 'SMB', country: 'United States' },
  { name: 'Quantum Logistics Inc', segment: 'Enterprise', country: 'Singapore' },
  { name: 'Horizon Retail Partners', segment: 'Mid-Market', country: 'Australia' },
  { name: 'Pinnacle Financial Advisory', segment: 'Enterprise', country: 'United Kingdom' },
  { name: 'Nova Cloud Systems', segment: 'SMB', country: 'Germany' },
  { name: 'Summit Research Labs', segment: 'Mid-Market', country: 'France' },
  { name: 'Beacon Software Co', segment: 'SMB', country: 'India' },
  { name: 'Atlas Supply Chain Solutions', segment: 'Enterprise', country: 'Brazil' },
  { name: 'Vanguard Health Tech', segment: 'Mid-Market', country: 'United States' },
  { name: 'Solaria Energy Systems', segment: 'SMB', country: 'Spain' },
  { name: 'Zenith Logistics', segment: 'SMB', country: 'Mexico' }
];

const PAYMENT_METHODS = ['Credit Card', 'Wire Transfer', 'Net 30 Invoice', 'PayPal', 'ACH Transfer'];
const ORDER_STATUSES = ['Completed', 'Delivered', 'Completed', 'Completed', 'Shipped'];

// Seeded random number generator for reproducible, realistic demo data
function createSeededRandom(seed = 123456) {
  let state = seed;
  return function() {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/**
 * Generate 520 realistic sales records from Jan 2024 to May 2025
 */
export function generateEnterpriseSalesData() {
  const rand = createSeededRandom(42981);
  const records = [];
  const startDate = new Date('2024-01-02');
  const endDate = new Date('2025-05-15');
  const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
  
  const totalRecords = 520;
  
  for (let i = 1; i <= totalRecords; i++) {
    // Generate dates with realistic Q4 spike and steady upward growth trend
    const dayProgress = Math.pow(rand(), 0.85); // slight skew towards later dates
    const dayOffset = Math.floor(dayProgress * totalDays);
    const orderDate = new Date(startDate.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    
    // Pick sales rep & region
    const rep = SALES_REPS[Math.floor(rand() * SALES_REPS.length)];
    const customer = CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)];
    const product = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
    
    // Quantity distribution based on product category & customer segment
    let baseQty = 1;
    if (customer.segment === 'Enterprise') {
      baseQty = Math.floor(rand() * 10) + 3; // 3 to 12
    } else if (customer.segment === 'Mid-Market') {
      baseQty = Math.floor(rand() * 6) + 1; // 1 to 6
    } else {
      baseQty = Math.floor(rand() * 3) + 1; // 1 to 3
    }
    
    // Low-price products sell in higher quantities
    if (product.unitPrice < 300) {
      baseQty = Math.round(baseQty * (1.5 + rand() * 2));
    }
    
    // Discounts (0%, 5%, 10%, 15%, 20%)
    const discountTier = [0, 0, 0.05, 0.05, 0.1, 0.15, 0.2][Math.floor(rand() * 7)];
    
    const grossSales = baseQty * product.unitPrice;
    const discountAmount = Math.round(grossSales * discountTier);
    const revenue = grossSales - discountAmount;
    const totalCost = baseQty * product.unitCost;
    const profit = revenue - totalCost;
    const profitMargin = Number(((profit / revenue) * 100).toFixed(1));
    
    const padId = String(1000 + i).padStart(5, '0');
    const isoDate = orderDate.toISOString().split('T')[0];
    
    records.push({
      orderId: `ORD-${orderDate.getFullYear()}-${padId}`,
      date: isoDate,
      orderDate: isoDate,
      customer: customer.name,
      customerSegment: customer.segment,
      country: customer.country,
      region: rep.region,
      salesperson: rep.name,
      category: product.category,
      product: product.name,
      quantity: baseQty,
      unitPrice: product.unitPrice,
      unitCost: product.unitCost,
      discount: discountTier,
      discountAmount: discountAmount,
      grossSales: grossSales,
      sales: revenue,
      revenue: revenue,
      cost: totalCost,
      profit: profit,
      profitMargin: profitMargin,
      paymentMethod: PAYMENT_METHODS[Math.floor(rand() * PAYMENT_METHODS.length)],
      status: ORDER_STATUSES[Math.floor(rand() * ORDER_STATUSES.length)]
    });
  }
  
  // Sort chronologically
  records.sort((a, b) => new Date(a.date) - new Date(b.date));
  return records;
}

export const DEMO_SALES_DATA = generateEnterpriseSalesData();

/**
 * Generate a clean downloadable CSV sample template
 */
export function generateSampleCSVTemplate() {
  const headers = [
    'Order ID',
    'Order Date',
    'Customer',
    'Customer Segment',
    'Country',
    'Region',
    'Salesperson',
    'Category',
    'Product',
    'Quantity',
    'Unit Price',
    'Discount',
    'Revenue',
    'Payment Method',
    'Status'
  ];
  
  const sampleRows = [
    ['ORD-2024-01001', '2024-01-15', 'Acme Global Corp', 'Enterprise', 'United States', 'North America', 'Sarah Jenkins', 'Electronics', 'Quantum Ultra Laptop 16"', '5', '1899', '0.05', '9020.25', 'Wire Transfer', 'Completed'],
    ['ORD-2024-01002', '2024-01-18', 'BlueWave Technologies', 'Mid-Market', 'United Kingdom', 'Europe', 'Marcus Vance', 'Software & SaaS', 'CloudSync Enterprise Pro (1-Yr)', '2', '2400', '0.10', '4320.00', 'Credit Card', 'Completed'],
    ['ORD-2024-01003', '2024-01-20', 'Nexus Dynamics Ltd', 'Enterprise', 'Japan', 'Asia Pacific', 'Michael Chen', 'Electronics', 'UltraWide 34" 4K Curved Monitor', '8', '850', '0.00', '6800.00', 'Wire Transfer', 'Delivered'],
    ['ORD-2024-01025', '2024-01-28', 'Starlight Media', 'SMB', 'United States', 'North America', 'Emily Rodriguez', 'Furniture', 'ErgoFlex Executive Chair', '4', '580', '0.05', '2204.00', 'PayPal', 'Completed'],
    ['ORD-2024-02005', '2024-02-04', 'Apex Synergy Group', 'Enterprise', 'Germany', 'Europe', 'Olivia Taylor', 'Office Hardware', 'SecureAuth Enterprise Gateway', '3', '1450', '0.00', '4350.00', 'Net 30 Invoice', 'Completed'],
    ['ORD-2024-02012', '2024-02-12', 'Beacon Software Co', 'SMB', 'India', 'Asia Pacific', 'David Kim', 'Software & SaaS', 'AI Business Analytics Suite', '1', '3200', '0.00', '3200.00', 'Credit Card', 'Completed'],
    ['ORD-2024-02019', '2024-02-19', 'Atlas Supply Chain', 'Enterprise', 'Brazil', 'Latin America', 'Alex Rivera', 'Furniture', 'AeroDesk Electric Standing Desk', '6', '920', '0.15', '4692.00', 'Wire Transfer', 'Completed'],
    ['ORD-2024-02027', '2024-02-27', 'Solaria Energy Systems', 'SMB', 'Spain', 'Europe', 'Olivia Taylor', 'Apparel & Merch', 'Custom Branded Corporate Apparel Pack', '10', '150', '0.00', '1500.00', 'Credit Card', 'Completed']
  ];
  
  const csvContent = [
    headers.join(','),
    ...sampleRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\r\n');
  
  return csvContent;
}
