export class FieldInfoHeader {
  isExpanded = false;

  constructor(
    public headerName?: string,
    public headerIcon?: string
  ) {}

  get hasIcon(): boolean {
    return this.headerIcon && this.headerIcon.trim().length > 0;
  }
}

export enum FieldInfoHeaderMode {
  GroupHeader,
  LabelHeader,
}
