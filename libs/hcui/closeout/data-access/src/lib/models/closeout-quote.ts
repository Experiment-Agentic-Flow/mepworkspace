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

export interface CloseoutQuotePayload {
    estimateId: string,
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
export interface CloseoutQuoteResponse
{
    id: string;
    estimateId: string;
    description: string;
    tax: number;
    overhead: number;
    markup: number;
    total: number;
    selectedQuoteId: string;
    quoteType: QuoteType;
    quoteOption: QuoteOption[];
}

export enum QuoteType {
    Standard = "Standard",
    Designation = "Designation",
}

export interface QuoteOption {
    quoteId: string;
    supplierName: string;
    contactId: string;
    cost: number;
    CostAdjustmentRate: number;
    CostAdjustment: number;
    netCost: number;
}
