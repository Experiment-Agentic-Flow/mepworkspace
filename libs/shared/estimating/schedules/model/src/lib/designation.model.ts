
export interface Designation {
  id: string;
  description: string;
  key: string;
  scheduleCategory?: string;
  designationType?: DesignationType;
}

export enum DesignationType {
  ScheduleItem = 'ScheduleItem',
  Designation = 'Designation'
}
