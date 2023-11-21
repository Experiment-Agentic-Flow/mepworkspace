export class ResultInformation {
  ManufacturerResult!: string;
  NameResult!: string;
  Path!: string;
  Discipline!: Discipline;
  FittingId!: number;
  FittingIdNumber!: string;
}

export  enum Discipline {
  None,
  PlumbingPiping,
  Electrical,
  SheetMetal,
  Mep,
  Discontinued,
  CableTray,
  Hangers,
}
