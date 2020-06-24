import { BreakdownPayloadModel } from "@hcworkspace/hcui/closeout/data-access";

 

    export enum LaborRateType {
      Crew = 0,
      Blended = 1
    }

 

    export interface LaborPayloadModel
    {
        id: string;
        estimateId: string;
        rateType: LaborRateType;
        crewItemList: LaborCrewItemModel[];
        indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
        blended: LaborBlendedModel;
        crewCostPerHour: number;
        directLaborTotalHours: number;
        directLaborCostTotal: number;
        indirectLaborCostTotal: number;
        indirectLaborHoursTotal: number;
        totalHours: number;
        laborCostTotal: number;
        directStarted: boolean;
        indirectStarted: boolean;
        breakdownStarted: boolean;
        //factoredHours: number;
        // totalCost: number;
    }
    export interface LaborCrewItemModel
    {
        id: string;
        description: string;
        quantity: number;
        cost: number;
        burden: number;
        fringe: number;
        total: number;
        delete: boolean;
    }

    export interface IndirectLaborCrewItemModel
    {
        id: string;
        description: string;
        hours: number;
        cost: number;
        burden: number;
        fringe: number;
        hourlyCost: number;
        total: number;
        delete: boolean;
    }

 

    export interface LaborBlendedModel
    {
        cost: number;
        burden: number;
        fringe: number;
        total: number;
    }

    export class NewLaborCrewItemModel implements LaborCrewItemModel {

        id: string;
        description: string;
        quantity: number;
        cost: number;
        burden: number;
        fringe: number;
        total: number;
        delete: boolean;
      
        constructor(crewItem: Partial<LaborCrewItemModel>) {
        
          Object.assign(this, crewItem);
      
        }
      }

      export class NewLaborBlendedModel implements LaborBlendedModel
    {
        cost: number;
        burden: number;
        fringe: number;
        total: number;

        constructor(crewItem: Partial<LaborBlendedModel>, total: number) {
        
          Object.assign(this, crewItem);
          this.total = total;
      
        }

    }

      export class NewIndirectLaborCrewItemModel implements IndirectLaborCrewItemModel {

        id: string;
        description: string;
        hours: number;
        cost: number;
        burden: number;
        fringe: number;
        hourlyCost: number;
        total: number;
        delete: boolean;
      
        constructor(indirecLaborcrewItem: Partial<IndirectLaborCrewItemModel>) {
        
          Object.assign(this, indirecLaborcrewItem);
      
        }
      }

      export interface AllLaborPayloadModel
      {
  
          labor: LaborPayloadModel;
          breakdown: BreakdownPayloadModel;
      }
