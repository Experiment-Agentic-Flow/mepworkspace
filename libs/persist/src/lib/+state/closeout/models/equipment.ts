

export interface EquipmentPayloadModel {
  id: string;
  estimateId: string;
  equipmentList: EquipmentViewModel[];
  equipmentInitialCost: number;
  equipmentTotalCost: number;
}

export enum RateType {
  Hourly = "Hourly",
  Daily = "Daily",
  Monthly = "Monthly",
}

export interface EquipmentViewModel {
  id: string;
  estimateId: string;
  equipment: string;
  quantity: number;
  rentalLength: number;
  rateType: RateType;
  rentalRate: number;
  initialTotal: number;
  tax: number;                    // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
  overhead: number;
  markup: number;
  adjustedTotal: number;
  delete: boolean;
}

export class NewEquipmentViewModel implements EquipmentViewModel {

  id: string;
  estimateId: string;
  equipment: string;
  quantity: number;
  rentalLength: number;
  rateType: RateType;
  rentalRate: number;
  initialTotal: number;
  tax: number;                    // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
  overhead: number;
  markup: number;
  adjustedTotal: number;
  delete: boolean;

  constructor(equipment: Partial<EquipmentViewModel>) {
  
    Object.assign(this, equipment);

  }
}