export class BaseCombo {
  hoverRow = '';
  keySuggestion: any;
  public visible = false;
  public focused = false;

  // Error fields
  public isError = false;
  public errorArgs: object | string[];
  // Mouse hovers result rows
  onRowEnter(option: any) {
    if ((this.hoverRow = option)) {
      this.keySuggestion = option;
    }
  }

  onRowLeave(option: any) {
    this.hoverRow = '';
    this.keySuggestion = '';
  }

  public get hasError() {
    return this.isError;
  }

  //this is for the selections in the dropdown
  bgColor(option: any) {
    const str = option;
    if (this.keySuggestion === str) {
      this.hoverRow = 'white';
      return '#e2e2e7';
    }
    if (this.hoverRow === str) {
      this.keySuggestion = 'white';
      return '#e2e2e7';
    }
  }
}
