export interface CloseoutQuote {
    id: string;
    estimateId: string;
    description: string;
    supplier?: string;
    supplierId?: string;
    cost: number;
    costAdjPercent: number;
    costAdjAmount: number;
    netCost: number;
    tax: number;
    overhead: number;
    markup: number;
    total: number;
}

export interface CloseoutQuoteResponse
{
    id: string;
    estimateId: string;
    description: string;
    supplier?: string;
    supplierId?: string;
    cost: number;
    costAdjPercent: number;
    costAdjAmount: number;
    netCost: number;
    tax: number;
    overhead: number;
    markup: number;
    total: number;
    quoteType: QuoteType;
}

export enum QuoteType {
    Standard = "Standard",
    Designation = "Designation",
}
