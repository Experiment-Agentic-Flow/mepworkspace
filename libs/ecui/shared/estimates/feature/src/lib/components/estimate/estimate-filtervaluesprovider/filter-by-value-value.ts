export class FilterByValueValue {
  public key: string; // the key is just the value that has been converted to a string, but the key should be approriately formatted
  public value: string | number | Date;
  //public checked: boolean;
  constructor(key: string, value: string | number | Date) {
    this.key = key;
    this.value = value;
    //this.checked = false;
  }
}
