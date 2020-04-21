export class FieldInfo {
  key: string;
  displayName: string;
  isDisabled: boolean = false;

  //For categorise field info
  headerName: string = '';
  headerIcon: string = '';

  //For multi select
  isChecked: boolean = false;

  constructor(init?: Partial<FieldInfo>) {
    if (init) {
      Object.assign(this, init);
    }
  }
}

export class FieldInfoHeader {
  headerName: string;
  headerIcon: string;
  isExpanded: boolean = false;

  constructor(init?: Partial<FieldInfoHeader>) {
    if (init) {
      Object.assign(this, init);
    }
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