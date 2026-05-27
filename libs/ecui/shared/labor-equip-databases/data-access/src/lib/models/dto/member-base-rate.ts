export class MemberBaseRate {
  baseRateColumnId: string;
  rates: number[]; // an array of rates to be averaged or summed
  average: boolean; // average the rates or, if false, sum the rates
  baseRate: number; // the average or sum of rates
  totalRate: number; // the baseRate plus user rate columns
}
