import { MeasurementSystem } from "../../+state/estimates/estimates/estimates.reducer";
export interface FittingDataFilter
{
   searchWords: string;
   measurementSystem: MeasurementSystem;
   startRecordIndex: number;
   recordCount: number;
}
