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
    createdDate?: string;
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
    createdDate?: string;
}

export enum QuoteType {
    Standard = "Standard",
    Designation = "Designation",
}