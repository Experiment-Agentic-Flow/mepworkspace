export class CostTypeDto {
    id: string;
    name: string;
    type: string;
    datemodified: Date;
    
    get isNewCostCategory(): boolean {
        return this.id == undefined;
    }
}

