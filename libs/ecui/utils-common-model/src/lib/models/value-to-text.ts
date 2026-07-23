export class ValueToText {
  constructor(
    public value: string | number | boolean,
    public text: string,
    public translationKey?: string
  ) {}

  static lookupValueText(entries: ValueToText[], value: string | number | boolean): string {
    const match = entries.find((entry) => entry.value == value);

    if (match) {
      return match.text;
    }

    const missing = entries.find((entry) => entry.value == undefined);

    return missing ? missing.text : undefined;
  }
}
