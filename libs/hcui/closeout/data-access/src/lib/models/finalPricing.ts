export interface FinalPricingPayloadModel
    {
        id: string;
        estimateId: string;
        footerTax: number;
        footerOverhead: number;
        footerMarkup: number;
        footerProjectTotal: number;
        materialPricing: MaterialPricingModel;
        laborPricing: LaborPricingModel;
        rentalEquipmentPricing: RentalEquipmentPricingModel;
        generalExpensePricing: GeneralExpensePricingModel;
        subContractorsPricing: SubContractorsPricingModel;
        quotesPricing: QuotesPricingModel;
    }

    export interface MaterialPricingModel
    {
        subtotal: number;
        tax: number;
        overhead: number;
        markup: number;
        total: number;
        pricedItemsTotalCost: number;
        quotedItemsTotalCost: number;
    }

    export interface LaborPricingModel
    {
        subtotal: number;
        tax: number;
        overhead: number;
        markup: number;
        total: number;
        directLaborTotalCost: number;
        breakdownFactoringTotalCost: number;
        indirectLaborTotalCost: number;
    }

    export interface RentalEquipmentPricingModel
    {
        subtotal: number;
        adjustment: number;
        total: number;
    }

    export interface GeneralExpensePricingModel
    {
        subtotal: number;
        adjustment: number;
        total: number;
    }

    export interface SubContractorsPricingModel
    {
        subtotal: number;
        adjustment: number;
        total: number;
    }

    export interface QuotesPricingModel
    {
        subtotal: number;
        adjustment: number;
        total: number;
    }

    export interface FinalPricingAdjustmentRequest
    {
        estimateId: string;
        subtotal: number;
        adjustment: number;
        projectTax: number;
        projectMarkup: number;
        projectOverhead: number;
        materialTotal: number;
        laborTotal: number;
        adjustableTotalOne: number;
        adjustableTotalTwo: number;
    }


    export interface FinalPricingAdjustmentResponse
    {
        adjustment: number;
        subtotal: number;
        total: number;
        projectTotal: number;
    }

    export interface FinalPricingTOMmodel
    {
        tax: number;
        overhead: number;
        markup: number;
        total: number;
        projectTotal: number;
    }


