export class DxLoadMessages {
  constructor(lang: string = 'en-US') {
    this._lang = lang;

    if (this._lang.trim().length === 0) {
      this._lang = 'en-US';
    }
  }

  private _lang: string;
  private _messages: { [key: string]: string } = {};

  addMessage(key: string, value: string) {
    this._messages[key] = value;
  }

  get messages(): { [key: string]: { [key: string]: string } } {
    const result = {};
    result[this._lang] = this._messages;
    return result;
  }
}
