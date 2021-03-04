export interface AuditTrailGridColumns {
    CatalogNumber?,
    ItemDescription
    WorkBreakdown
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
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'wbsTags',
    Size: 'sizeString',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridSwissColumns: AuditTrailGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'workBreakdown',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridUKColumns: AuditTrailGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'workBreakdown',
    Size: 'sizeString',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const AuditTrailGridUSElectricalColumns: AuditTrailGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    WorkBreakdown: 'workBreakdown',
    Size: 'sizeString',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}