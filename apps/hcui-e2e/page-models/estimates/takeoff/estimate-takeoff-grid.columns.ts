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
    Size: 'sizes',
    Manufacturer: 'manufacturer',
    Quantity: 'quantity',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: "priceLaborUnit"
}

export const TakeoffGridSwissColumns: TakeoffGridColumns = {
    CatalogNumber: 'catalogNumber',
    ItemDescription: 'itemDescription',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: 'priceLaborUnit'
}

export const TakeoffGridUKColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    CatalogNumber: 'catalogNumber',
    Size: 'sizes',
    ItemType: 'itemType',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: 'priceLaborUnit'
}

export const TakeoffGridUSElectricalColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    CatalogNumber: 'catalogNumber',
    Size: 'sizes',
    ItemType: 'itemType',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: 'priceLaborUnit'
}

export const TakeoffGridUSMechanicalColumns: TakeoffGridColumns = {
    ItemDescription: 'itemDescription',
    CatalogNumber: 'catalogNumber',
    Size: 'sizes',
    Material: 'material',
    ItemType: 'itemType',
    Manufacturer: 'manufacturer',
    Price: 'unitPrice',
    Labor: 'labor',
    PriceLaborUnit: 'priceLaborUnit'
}