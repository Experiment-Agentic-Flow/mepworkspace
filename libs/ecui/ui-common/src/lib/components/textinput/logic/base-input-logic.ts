export class BaseInputLogic {
  static readonly defaultBorderBottom = '3px solid white';
  static readonly focusedBorderBottom = '3px solid #009AD9';
  static readonly errorBorderBottom = '3px solid #E72B2D';

  focused = false;

  // Error message
  errorCode = '';
  errorArgs: object | string[] | undefined;

  static getBorderBottom(value: any) {
    if (value.hasError) {
      return BaseInputLogic.errorBorderBottom;
    }
    return value.focused ? BaseInputLogic.focusedBorderBottom : BaseInputLogic.defaultBorderBottom;
  }

  get hasError() {
    return this.errorCode.length > 0;
  }

  // (ED 020619) TODO: Seems like this sort of thing should be handled via CSS and applying a class. Inline styling is hard to maintain.
  get borderBottom() {
    return BaseInputLogic.getBorderBottom(this);
  }

  clearError() {
    this.errorCode = '';
    this.errorArgs = undefined;
  }
}
