export class CheckBoxConfig {
  label:string;
  checked:boolean;

  static create(label:string, checked:boolean):CheckBoxConfig {
    const config = new CheckBoxConfig();
    config.label = label;
    config.checked = checked;
    return config;
  }
}