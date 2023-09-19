export interface BomLineInterface {
  Description: string,
  Catalog: string,
  ManufacturerName: string,
  PriceQuantity: number,
  ProductType: string,
  Size: string,
  CrossReferences: CrossReferenceInterface[]
}

interface CrossReferenceInterface {
  Source: string,
  Identifier: string
}
