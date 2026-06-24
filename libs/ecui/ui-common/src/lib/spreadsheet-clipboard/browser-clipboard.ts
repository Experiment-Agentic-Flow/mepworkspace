// navigator.clipboard.readText isn't found on FireFox IF users don't set dom.events.testing.asyncClipboard to true.
// See https://stackoverflow.com/questions/67440036/navigator-clipboard-readtext-is-not-working-in-js

export class BrowserClipboard {
  private errorUnsupported = "Not supported by this browser"; // this does not need to be translated
  // NOTE:
  // We have to make the calls to the clipboard in this strange way:
  //    navigator.clipboard["readText"]();
  // to avoid various problems with browsers that don't support all clipboard methods
  private readonly hasClipboard: boolean;

  constructor() {
    this.hasClipboard = !!navigator.clipboard;
  }

  private canDo(propName: string): boolean {
    // Check if document has focus before attempting to read clipboard
    if (!document.hasFocus()) {
      return false;
    }

    return this.hasClipboard && typeof (navigator.clipboard[propName]) === "function";
  }

  public canReadText(): boolean {
    return this.canDo('readText');
  }

  public canWriteText(): boolean {
    return this.canDo('writeText');
  }

  readText(): Promise<string> {
    if (!this.canReadText()) {
      return Promise.reject(new Error(this.errorUnsupported));
    }

    return navigator.clipboard["readText"]();
  }

  writeText(data: string): Promise<void> {
    ;
    if (!this.canWriteText()) {
      return Promise.reject(new Error(this.errorUnsupported));
    }

    return navigator.clipboard["writeText"](data);
  }
}
