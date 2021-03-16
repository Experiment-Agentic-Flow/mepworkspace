export interface TakeoffGridColumns {
    System?,
    Material?,
    CatalogNumber?,
    ItemType?,
    ItemDescription
    Size?,
    Manufacturer
    Supplier?
    Quantity?
    Price
    PriceLaborUnit
    Labor
    Drawing?
    Quote?
}

export const TakeoffGridCommonColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    Size: 'sizeString',
    Manufacturer: 'manufacturer',
    Quantity: 'quantity',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue"
}

export const TakeoffGridSwissColumns: TakeoffGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue"
}

export const TakeoffGridUKColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    CatalogNumber: 'catalogNumber',
    Size: 'sizeString',
    Quantity: 'quantity',
    ItemType: 'itemType',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue"
}

export const TakeoffGridUSElectricalColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    CatalogNumber: 'catalogNumber',
    Size: 'sizeString',
    ItemType: 'itemType',
    Manufacturer: 'manufacturer',
    Quantity: 'quantity',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnitDisplayValue"
}