export interface CloseoutQuote {
    description: string,
    supplier: string,
    cost: number,
    costAdjPercent: number,
    costAdjAmount: number,
    netCost: number,
    tax: number,
    overhead: number,
    markup: number,
    total: number
}