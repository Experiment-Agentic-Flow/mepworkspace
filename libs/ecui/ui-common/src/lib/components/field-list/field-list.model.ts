export class FieldChooserFieldInfo {
  isDisabled = false;

  //For categorise field info
  headerName = '';
  headerIcon = '';

  //For multi select
  isChecked = false;

  constructor(public key: string, public displayName: string) {
  }
}

export class FieldInfoHeader {
  isExpanded = false;

  constructor(public headerName?: string, public headerIcon?: string) {
  }

  get hasIcon():boolean {
    return this.headerIcon && this.headerIcon.trim().length > 0;
  }
}

export enum FieldInfoSelectionMode {
  Single,
  Multiple
}

export enum FieldInfoHeaderMode {
  GroupHeader,
  LabelHeader
}