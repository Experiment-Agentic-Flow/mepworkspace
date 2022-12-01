export interface SearchGridColumns {
    CatalogNumber?,
    ItemDescription
    Size?,
    Material
    Manufacturer
    Price
}

export const SearchGridCommonColumns: SearchGridColumns = {
    CatalogNumber: 'catalogueNumber',
    ItemDescription: 'description',
    Size: 'size',
    Material: 'finish',
    Manufacturer: 'manufacturer',
    Price: 'price',
}

export const SearchGridSwissColumns: SearchGridColumns = {
    CatalogNumber: 'catalogueNumber',
    ItemDescription: 'description',
    Material: 'finish',
    Manufacturer: 'manufacturer',
    Price: 'price',
}

export const SearchGridUKColumns: SearchGridColumns = {
    CatalogNumber: 'catalogueNumber',
    ItemDescription: 'description',
    Size: 'size',
    Material: 'finish',
    Manufacturer: 'manufacturer',
    Price: 'price',
}

export const SearchGridUSElectricalColumns: SearchGridColumns = {
    CatalogNumber: 'catalogueNumber',
    ItemDescription: 'description',
    Size: 'size',
    Material: 'finish',
    Manufacturer: 'manufacturer',
    Price: 'price',
}

export const SearchGridUSMechanicalColumns = {
    CatalogNumber: 'catalogueNumber',
    ItemDescription: 'description',
    Size: 'size',
    Material: 'finish',
    Manufacturer: 'manufacturer',
    Price: 'price',
}