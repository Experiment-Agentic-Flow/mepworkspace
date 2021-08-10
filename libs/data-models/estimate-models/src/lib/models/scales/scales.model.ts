import { DxoStateStoringModule } from "devextreme-angular/ui/nested";

export interface Scale {
  id?: number;
  identifier?: Platformidentifier;
  name:string;
  screenLength:number;
  screenUnitType:string;
  drawingLength:number;
  drawingUnitType:string;
  category?:string;
  createdOn?: Date;
  createdBy?: string;
  scaleType?: string
}
export interface Platformidentifier {
    customerId: string;
    applicationId: string
}
