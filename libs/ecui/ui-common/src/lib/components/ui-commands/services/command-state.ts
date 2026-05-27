export class CommandState {
  // the router will set this
  public cmdName: string | undefined;

  // NOTE: menuLabelOverride and toolTipOverride is not yet implemented, there is a tooltipHelper that is handling this
  // sortof thing but this should be refactored.

  // The query command can override the label and/or tooltip.  If undefined, use default values.
  public menuLabelOverride: string | undefined;
  public toolTipOverride: string | undefined;

  constructor(
    public isDisabled: boolean = false,
    public isChecked: boolean = false,
    public isHidden: boolean = false) {
  }

  // quick one-liner to set the state values
  setState(isDisabled: boolean = false, isChecked: boolean = false, isHidden: boolean = false) {
    this.isDisabled = isDisabled;
    this.isChecked = isChecked;
    this.isHidden = isHidden;
  }
}
