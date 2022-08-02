// This is a simple class for encapsulating bitwise operations on flag fields to reduce the
// chance for error and to make understanding intention of code easier.  This also isolates the case where
// we have to disable the TSLINT rule of 'no-bitwise'
export class FlagField {
    static testFlag(value: number, flag: number): boolean {
        // tslint:disable-next-line: no-bitwise
        return ((value ?? 0) & flag) !== 0;
    }

    static setFlag(value: number, flag: number): number {
        // tslint:disable-next-line: no-bitwise
        return (value ?? 0) | flag;
    }

    static clearFlag(value: number, flag: number): number {
        // tslint:disable-next-line: no-bitwise
        return (value ?? 0) & (~flag);
    }

    // this is handy if you have a boolean value that determines whther to set or clear
    static setOrClearFlag(value: number, flag: number, setFlag: boolean): number {
        let newValue: number;
        if (setFlag)
            newValue = FlagField.setFlag(value, flag); 
        else 
            newValue = FlagField.clearFlag(value, flag);

        return newValue; 
    }

}
