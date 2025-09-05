export enum Industry {
  Mechanical = 'Mechanical',
  Electrical = 'Electrical',
  HVAC = 'HVAC',
  ICT = 'ICT',
  SheetMetal = 'SheetMetal',
  SpecialtyConstruction = 'SpecialtyConstruction',
  GeneralConstruction = 'GeneralConstruction',
}

export interface IndustryData {
  type: Industry;
  name: string;
}
