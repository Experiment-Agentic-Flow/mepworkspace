import { DataType, FieldFormat, FieldFormatMode } from "@hcworkspace/ecui/utils-common";

// a place to put some test code
export class TestPlace {

    static testMe() {
        let expectation = new Expectation(false);
        let expect = (value: any ) => { return expectation.expect(value);};

        let fieldFormat = new FieldFormat('B', DataType.Boolean);
        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
    
        fieldFormat = new FieldFormat('BT', DataType.Boolean);
        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
    
        fieldFormat = new FieldFormat('BY', DataType.Boolean);
        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
    
        fieldFormat = new FieldFormat('B1', DataType.Boolean);
        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
    
        fieldFormat = new FieldFormat('BX', DataType.Boolean);
        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
        expect(fieldFormat.toFormatString()).toBe('BX');
    }
}


class Expectation {
    public actualValue: any;

    constructor(public showAlerts) {

    }

    expect(actualValue: any): Expectation {
        this.actualValue = actualValue;
        return this;
    }

    breakPoint() {
    }

    toBe(expectValued: any) {
        let result = (this.actualValue == expectValued);
        if (!result)
            this.showAlerts ? alert("toBe failed") : this.breakPoint();

        return result;
    }

    toBeTruthy() {
        let result = ! !this.actualValue;
        if (!result)
            this.showAlerts ? alert("toBeTruthy failed") : this.breakPoint();

        return result;
    }

    toBeFalsy() {
        let result = !this.actualValue;
        if (!result)
            this.showAlerts ? alert("toBeFalsy failed") : this.breakPoint();

        return result;
    }

    toBeLessThan(expectValued: string | number) {
        let result = (this.actualValue < expectValued);
        if (!result)
            this.showAlerts ? alert("toBeLessThan failed") : this.breakPoint();

        return result;
    }

    toBeLessThanOrEqual(expectValued: string | number) {
        let result = (this.actualValue <= expectValued);
        if (!result)
            this.showAlerts ? alert("toBeLessThanOrEqual failed") : this.breakPoint();

        return result;
    }

    toBeGreaterThan(expectValued: string | number) {
        let result = (this.actualValue > expectValued);
        if (!result)
            this.showAlerts ? alert("toBeGreaterThan failed") : this.breakPoint();

        return result;
    }

    toBeGreaterThanOrEqual(expectValued: string | number) {
        let result = (this.actualValue >= expectValued);
        if (!result)
            this.showAlerts ? alert("toBeGreaterThanOrEqual failed") : this.breakPoint();

        return result;
    }

    toBeDefined() {
        let result = (this.actualValue != undefined);
        if (!result)
            this.showAlerts ? alert("toBeDefined failed") : this.breakPoint();

        return result;
    }

    toBeUndefined() {
        let result = (this.actualValue == undefined);
        if (!result)
            this.showAlerts ? alert("toBeUndefined failed") : this.breakPoint();

        return result;
    }

}
