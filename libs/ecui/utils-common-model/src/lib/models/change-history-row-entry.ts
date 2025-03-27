export class ChangeHistoryRowEntry {
  isFromToEntry: boolean;
  isLabelEntry: boolean;
  toText: string = "to";
  // See comments in ChangeHistoryRowComponent
  valuesHtml: string ="";    

  constructor(public labelText: string, public fromValueText: string, public toValueText?: string) {
      this.isLabelEntry = this.labelText != undefined; 
      if (fromValueText != undefined && toValueText == undefined) {
          this.isFromToEntry = false;
      } else {
          this.isFromToEntry = true;
      }

      this.valuesHtml = "";
      if (this.isLabelEntry) {
        this.valuesHtml = "&bullet;&nbsp;";
        // Ditto on <i>
        this.valuesHtml += `<i>${this.labelText}:</i>&nbsp;&nbsp;`;
      }
      this.valuesHtml += this.fromValueText;
      if (this.isFromToEntry) {
        this.valuesHtml += `&nbsp;&nbsp;<i>${this.toText}</i>&nbsp;&nbsp;${toValueText}`;
      }
  }
}