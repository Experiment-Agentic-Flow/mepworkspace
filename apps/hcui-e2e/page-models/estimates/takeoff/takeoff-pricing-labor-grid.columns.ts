export interface TakeoffPricingLaborGridColumns {
    Price?: string,
    Labor?: string,
    TotalPrice?: string,
    TotalLabor? :string
}

export const TakeoffPricingGridColumns: TakeoffPricingLaborGridColumns = {
    Price: 'price',
    TotalPrice: 'totalPrice',
}

export const TakeoffLaborGridColumns: TakeoffPricingLaborGridColumns = {
    Labor: 'labor',
    TotalLabor: 'totalLabor' 
}

