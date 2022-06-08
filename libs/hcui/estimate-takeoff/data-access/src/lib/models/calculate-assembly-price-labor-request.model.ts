export interface CalculateAssemblyPriceLaborRequest {
  assemblyQuantity?: number,
  assemblyContents: [
    {
      discountMultiplier: number,
      quantity: number,
      unitPrice: number,
      priceLaborUnit: number,
      labor: number,
      assemblyLength: number,
      assemblyCount: number,
      priceQuantity: number,
      laborQuantity: number,
    }
  ]
}
