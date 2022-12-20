export class RateTableBlend {
    rateTableId: string;
    baseRateColumn: string; // Which base rate column to use from the rate table pointed to by rateTableId.
    quantity: number; // Used as the weight of the rates in this rate table towards the blended rates.
}

export class LabEqBlendedRateTableDto {
    static constraints = {code: {minLength: 1, maxLength: 40},name: {minLength: 1, maxLength: 80}};
    id: string;
    databaseId: string;
    code: string;
    name: string;
    rateTableBlends: RateTableBlend[];
    isDeleted: boolean;
    lastModified: Date;
}
