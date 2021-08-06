export interface SummaryGridColumns {
    System?,
    Material?,
    CatalogNumber?,
    ItemType?,
    ItemDescription
    Size?,
    Manufacturer
    Supplier?
    Quantity
    Price
    DiscountMultiplier
    NetPrice
    PriceLaborUnit
    Labor
    TotalPrice
    TotalLabor
    Drawing?
    QuoteRequest?
}

export const SummaryGridCommonColumns: SummaryGridColumns = {
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    Manufacturer: 'manufacturer',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const SummaryGridSwissColumns: SummaryGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Manufacturer: 'manufacturer',
    Supplier: 'supplier',
    QuoteRequest: 'quotes',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const SummaryGridUKColumns: SummaryGridColumns = {
    ItemType: 'itemType',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    Manufacturer: 'manufacturer',
    Supplier: 'supplier',
    QuoteRequest: 'quotes',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const SummaryGridUSElectricalColumns: SummaryGridColumns = {
    ItemType: 'itemType',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    Manufacturer: 'manufacturer',
    Supplier: 'supplier',
    QuoteRequest: 'quotes',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export const SummaryGridUSMechanicalColumns: SummaryGridColumns = {
    /*System: 'system',
    Material: 'material',
    CatalogNumber: 'catalogNumber',
    ItemType: 'itemType',
    ItemDescription: 'itemDescription',
    Size: 'size',
    Manufacturer: 'manufacturer',
    Vendor: 'vendor',
    Quantity: 'quantity',
    Price: 'price',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    PricePer: 'pricePer',
    Labor: 'laborHours',
    TotalPrice: 'totalPrice',
    TotalLabor: 'totalLabor',
    Drawing: 'drawingName',
    Quote: 'quote',*/
    ItemType: 'itemType',
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    Manufacturer: 'manufacturer',
    Supplier: 'supplier',
    QuoteRequest: 'quotes',
    Quantity: 'quantity',
    Price: 'unitPrice',
    DiscountMultiplier: 'discountMultiplier',
    NetPrice: 'netPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue",
    TotalPrice: 'priceTotal',
    TotalLabor: 'laborTotal',
}

export enum SummaryGroupByColumns {
    Drawing = 'drawing',
    ItemType = 'itemType',
    Manufacturer = 'manufacturer',
    Supplier = 'supplier',
    WorkBreakdown = 'workBreakdown',
}