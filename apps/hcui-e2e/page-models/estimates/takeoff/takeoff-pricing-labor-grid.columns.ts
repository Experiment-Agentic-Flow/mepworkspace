export interface TakeoffPricingLaborGridColumns {
    Price?: string,
    Labor?: string,
    PriceLaborUnit: string,
    TotalPrice?: string,
    TotalLabor? :string
}

export const TakeoffPricingGridColumns: TakeoffPricingLaborGridColumns = {
    Price: 'price',
    PriceLaborUnit: '',
    TotalPrice: 'totalPrice',
}

export const TakeoffLaborGridColumns: TakeoffPricingLaborGridColumns = {
    Labor: 'price',
    PriceLaborUnit: '',
    TotalLabor: 'totalLabor' 
}

