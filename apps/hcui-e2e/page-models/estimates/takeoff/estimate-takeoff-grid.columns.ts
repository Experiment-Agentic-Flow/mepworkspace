export interface TakeoffGridColumns {
    System?,
    Material?,
    CatalogNumber?,
    ItemType?,
    ItemDescription
    Size,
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
    Quote?
}

export const TakeoffGridCommonColumns: TakeoffGridColumns = {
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