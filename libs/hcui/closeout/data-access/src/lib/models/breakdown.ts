export enum BreakdownType {
    System = "System",
    Drawing = "Drawing",
    WorkBreakdown = "Work Breakdown",
    WorkBreakdown2 = 'WorkBreakdown2',
    WorkBreakdown3 = 'WorkBreakdown3',
    WorkBreakdown4 = 'WorkBreakdown4',
    WorkBreakdown5 = 'WorkBreakdown5',
    WorkBreakdown6 = 'WorkBreakdown6'
}

export interface BreakdownPayloadModel
{
    id: string;
    estimateId: string;
    selectedBreakdown: BreakdownType | null;
    globalFactors: GlobalFactors[];
    systemBreakdowns: Breakdown[];
    drawingBreakdowns: Breakdown[];
    wbsBreakdowns: Breakdown[];

    // footer values
    unfactoredLaborHours: number;
    totalLaborFactor: number;
    totalLaborHours: number;
}

export interface GlobalFactors
{
    id: string;
    initialHours: number;
    globalFactor: number;
    globalAdjHours: number;
    globalAdjHoursDisplay: string;
    totalGlobalHours: number;
}

export interface Breakdown
{
    id: string;
    name: string;
    initialHours: number;
    factor: number;
    adjHours: number;
    globalAdjHours: number;
    globalAdjHoursDisplay: string;
    totalHours: number;
    adjHoursDisplay: string;
    treeName?: string; // needed for WBS PRO
    drawingId?: string; // needed for drawings
}


export class NewGlobalFactorsViewModel implements GlobalFactors {

  id: string;
  initialHours: number;
  globalFactor: number;
  globalAdjHours: number;
  globalAdjHoursDisplay: string;
  totalGlobalHours: number;

    constructor(globalFactors: Partial<GlobalFactors>) {

      Object.assign(this, globalFactors);

    }
  }


  export class NewSystemBreakdownViewModel implements Breakdown {

    id: string;
    name: string;
    initialHours: number;
    factor: number;
    adjHours: number;
    globalAdjHours: number;
    globalAdjHoursDisplay: string;
    totalHours: number;
    adjHoursDisplay: string;

    constructor(breakdowns: Partial<Breakdown>) {

      Object.assign(this, breakdowns);

    }
  }


