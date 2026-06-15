import { FormatParse } from "@hcworkspace/ecui/utils-common";

export class ItemLookupTableVariableCell {
  static separator = " - ";
  public variableName: string;
  public choiceName: string;
  private choiceCodeText: string;

  private _choiceCode: number;
  public get choiceCode(): number { return this._choiceCode };
  public set choiceCode(value: number) {
    this._choiceCode = value;
    this.choiceCodeText = FormatParse.getFormattedNumberText(this.choiceCode, "V8:Z+");
  };
  
  public get title(): string {
    let title = "";
    if (this.choiceCodeText && this.choiceName) {
      title =  this.choiceCodeText + ItemLookupTableVariableCell.separator + this.choiceName;
    } else if (this.choiceCodeText) {
      title = this.choiceCodeText;
    } else {
      title = this.choiceName;
    }

    return title;
  }

  constructor(choiceCode?: number, choiceName?: string, variableName?: string) {
    this.variableName = variableName;
    this.choiceName = choiceName;
    this.choiceCode = choiceCode;
  }

  static isTitleFieldName(fieldName: string): boolean {
    return fieldName == "title";
  }  
}
