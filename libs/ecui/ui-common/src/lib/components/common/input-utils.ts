export class InputUtils {
  static getSelectedText(input: HTMLInputElement): string {
    let  selectedText = "";
    if (input && input.selectionStart != undefined && input.selectionEnd != undefined) {
      const start = Math.min(input.selectionStart, input.selectionEnd);
      const end = Math.max(input.selectionStart, input.selectionEnd);
      if (start !== end) {
        selectedText = input.value.slice(start, end);
      }
  
    return selectedText;
    }

  }
}