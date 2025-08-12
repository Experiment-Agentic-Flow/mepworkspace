export interface CloseoutQuote {
    id: string,
    estimateId: string,
    description: string,
    supplier: Supplier,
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
    cost: number;
    tax: number;
    overhead: number;
    markup: number;
    total: number;
    supplier: Supplier;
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

export interface Supplier {
    supplierName: string;
    contactId: string;
}
