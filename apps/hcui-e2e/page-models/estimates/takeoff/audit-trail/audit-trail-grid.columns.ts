export interface AuditTrailGridColumns {
    Catalog,
    CatalogNumber?,
    ItemDescription,
    WorkBreakdown,
    Size?,
    Quantity
    Price
    DiscountMultiplier
    NetPrice
    Labor
    PriceLaborUnit
    TotalPrice
    TotalLabor
}

export const AuditTrailGridCommonColumns: AuditTrailGridColumns = {
    Catalog: 'catalog',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'workBreakdown1',
    Size: 'sizeString',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridSwissColumns: AuditTrailGridColumns = {
    Catalog: 'catalog',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'workBreakdown1',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridUKColumns: AuditTrailGridColumns = {
    Catalog: 'catalog',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    WorkBreakdown: 'workBreakdown1',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridUSElectricalColumns: AuditTrailGridColumns = {
    Catalog: 'catalog',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    WorkBreakdown: 'workBreakdown1',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridUSMechanicalColumns: AuditTrailGridColumns = {
    Catalog: 'catalog',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    WorkBreakdown: 'workBreakdown1',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}