export class FieldChooserFieldInfo {
  isDisabled = false;

  //For categorise field info
  headerName = '';
  headerIcon = '';

  //For multi select
  isChecked = false;

  constructor(
    public key: string,
    public displayName: string
  ) {}
}

export enum FieldInfoSelectionMode {
  Single,
  Multiple,
}
