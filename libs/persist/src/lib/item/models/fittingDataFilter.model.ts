import { MeasurementSystem } from "../../+state/estimates/estimates/estimates.reducer";
export interface FittingDataFilter
{
   searchWords: string;
   startRecordIndex: number;
   productDisciplineID: number;
   recordCount: number;
   unitsOriginID?: number;
   manufacturerID?: number;
}
//devnote:ProductDisciplineID  defs from BD catalog
//ProductDiscipline
// 7 ADSKMEP
// 9 CableTray
// 8 Discontinued
// 4 Electrical
// 6 MEP
// 1 None
// 2 Piping - Plumbing
// 5 Sheet - Metal