export class Undefined {
    // tslint:disable: triple-equals
    static toZero(value: number) {
        return value == undefined ? 0 : value;
    }

    static toOne(value: number) {
        return value == undefined ? 1 : value;
    }

    static toFalse(value: boolean) {
      return value == undefined ? false : value;
    }
  
    static toValue(value: number, defaultValue: number) {
        return value == undefined ? defaultValue : value;
    }

}
