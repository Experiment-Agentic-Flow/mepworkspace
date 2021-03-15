export interface AuditTrailGridColumns {
    CatalogNumber?,
    ItemDescription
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