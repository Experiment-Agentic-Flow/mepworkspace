// This is a basic implementation.
// We currently only use primary or primary-region, e.g. "en-US" or "nl"
export class LocaleId {
  public primary: string;
  public script: string;
  public region: string;
  public variant: string;

  constructor(language: string) {
    this.primary = language;
    if (language.indexOf('-') > 0) {
      const parts = language.split('-');

      this.primary = parts[0].toLowerCase();
      this.script = '';
      this.region = '';
      this.variant = '';
      if (parts.length === 2) {
        this.region = parts[1].toUpperCase();
      } else if (parts.length === 3) {
        this.script = parts[1].toUpperCase();
        if (this.script.length > 1) {
          this.script = this.script.substring(0, 1).toUpperCase() + this.script.substring(1).toLowerCase();
        }

        this.region = parts[2].toUpperCase();
      }
    }
  }
}
