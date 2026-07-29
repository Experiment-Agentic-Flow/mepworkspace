import { FormatParse } from '@hcworkspace/ecui/utils-common';

export class ItemLookupTableVariableCell {
  private static readonly separator = ' - ';
  public variableName: string | undefined;
  public choiceName: string | undefined;
  private choiceCodeText: string | undefined;
  private choiceCode: number | undefined;

  public getChoiceCode(): number | undefined {
    return this.choiceCode;
  }
  public setChoiceCode(value: number | undefined): void {
    this.choiceCode = value;
    this.choiceCodeText = value !== undefined ? FormatParse.getFormattedNumberText(value, 'V8:Z+') : '';
  }

  public getTitle(): string {
    let title = '';
    if (this.choiceCodeText && this.choiceName) {
      title = this.choiceCodeText + ItemLookupTableVariableCell.separator + this.choiceName;
    } else if (this.choiceCodeText) {
      title = this.choiceCodeText;
    } else if (this.choiceName) {
      title = this.choiceName;
    }

    return title;
  }
}
