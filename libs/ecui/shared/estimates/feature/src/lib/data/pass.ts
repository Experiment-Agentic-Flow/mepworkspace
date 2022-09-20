// someday we will have passes, for now this is just for history display

export enum PassType {
    Add = 0,
    Subtract = 1
}

export class PassValue {
    constructor(
        public name: string,
        public unit: string,
        public value: number) {

    }    
}

export class Pass {
    passNumber: number;
    type: PassType;
    values: PassValue[];
    result: PassValue; // don't need the name, but it is nice that result is the same type as the values.  Name will be blank

    constructor(passType?: PassType) { 
        this.passNumber =  0;
        this.type = passType ?? PassType.Add;
        this.values = [];
        this.result = new PassValue("", "", 0);
    }
}
/*
export class PassTable {
    passes: Pass[];
    //total: number; 
    unit: string;  

    constructor() {
        this.passes = []
        this.unit = "";  
    }

    public get total(): number {
        let total = 0;
        // TODO: this is naive = we might in the future have diff units on diff passes
        this.passes.forEach(pass => total += pass.result.value);
        return total;
    }

    public createNewPass(values: {name: string, unit: string, value: number}[]): Pass {
        const pass = new Pass();

        pass.passNumber = this.nextPassNumber;

        pass.values = [];
        pass.type = PassType.Add;
        values.forEach(v => pass.values.push(new PassValue(v.name, v.unit, v.value)));
        return pass;
    }

    public get nextPassNumber(): number {
        let passNumber = 0;
        this.passes.forEach(pass => { if (passNumber < pass.passNumber) passNumber = pass.passNumber });

        // I am pondering using fractional pass numbers in the future to represent "replace" passes.
        // In case we encounter a fractional pass like 3.xyz, the next pass number will be 4 (not 4.xyz)
        return Math.floor(passNumber) + 1;
    }
}
*/