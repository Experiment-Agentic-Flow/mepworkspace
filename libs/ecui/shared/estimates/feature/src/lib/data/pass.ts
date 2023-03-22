export enum OldPassType {
    Add = 0,
    Subtract = 1
}

export enum PassType {
    Add = "add",
    Subtract = "subtract",
    Replace = "replace",
    Remove = "remove",
    Edit = "edit",
    Initial = "initial", // this is for cases where an EstimateItem starts with a non-zero Takeoff Qty
    New = "new" // not a real pass type, just for places where we don't have a pass yet
}

export class PassValue {
    constructor(
        public name: string,
        public unit: string,
        public value: number,
        public valueName?: string, // this is for variables with choices
        public drawingId?: string,
        public annotationId?: string) {

        // TODO: not ready yet for this inthe service  
        if (this.valueName)
          delete this.valueName;
    }    
}

export class Pass {
    static passNumberFieldNamePrefix = "passNumber_";

    passNumber: number;
    type: PassType;
    remark: string;
    values: PassValue[];
    result: PassValue; // don't need the name, but it is nice that result is the same type as the values.  Name will be blank

    constructor(passType = PassType.Add, passNumber = 0) { 
        this.passNumber = passNumber;
        this.type = passType;
        this.remark = "";
        this.values = [];
        this.result = new PassValue("", "", 0);
    }

    static composePassNumberFieldName(passNumber: number): string {
      return Pass.passNumberFieldNamePrefix + passNumber.toString().replace(".", "_");      
    }

    static decomposePassNumberFieldName(fieldName: string): number {
      let passNumber = 0;
      if (fieldName.startsWith(Pass.passNumberFieldNamePrefix)) {
        const passNumberString  = fieldName.substring(Pass.passNumberFieldNamePrefix.length).replace("_", ".");
        passNumber = parseFloat(passNumberString);
        if (isNaN(passNumber))
          passNumber = 0;
      }

      return passNumber;
    }

    static clone(cloneFrom: Pass): Pass {
      //const cloneFrom = this;
      const pass = new Pass(cloneFrom.type, cloneFrom.passNumber);
      pass.remark = cloneFrom.remark;
      cloneFrom.values.forEach(v => {
        pass.values.push(new PassValue(v.name, v.unit, v.value, v.valueName, v.drawingId, v.annotationId))
      });

      pass.result = new PassValue(cloneFrom.result.name, cloneFrom.result.unit, cloneFrom.result.value, cloneFrom.result.valueName, cloneFrom.result.drawingId, cloneFrom.result.annotationId);

      return pass;
    }
}

export class PassTable {
    passes: Pass[];
    
    // optional place to keep track of a current pass
    currentPassIndex: number;
    get currentPass() {return this.passes[this.currentPassIndex]}

    //total: number; 
    //unit: string;  

    constructor() {
        this.passes = []
        //this.unit = "";  
    }

    public get total(): number {
        let total = 0;
        // TODO: this is naive = we might in the future have diff units on diff passes
        this.passes.forEach(pass => total += pass.result.value);
        return total;
    }

    public static loadPassesByNumber(passes: { [passNumberAsString: string]: Pass }): Pass[] {
        return passes ? Object.values(passes).sort((pass1, pass2) => pass1.passNumber - pass2.passNumber) : [];
    }

    public createNewPass(passType: PassType, passRemark: string, values: {name: string, unit: string, value: number, valueName?: string, drawingId?: string, annotationId?: string}[], result?: {name: string, unit: string, value: number} ): Pass {
        const pass = new Pass(passType ?? PassType.Add, this.nextPassNumber);

        pass.remark = passRemark;
        pass.values = [];
        if (values)
          values.forEach(v => pass.values.push(new PassValue(v.name, v.unit, v.value, v.valueName, v.drawingId, v.annotationId)));

        pass.result = result ?? new PassValue("", "", 0);

        this.passes.push(pass);

        this.passes.sort((pass1, pass2) => pass1.passNumber - pass2.passNumber);        

        return pass;
    }

    public get nextPassNumber(): number {
        let passNumber = 0;
        this.passes.forEach(pass => { 
            if (passNumber < pass.passNumber) 
                passNumber = pass.passNumber;
        });

        // I am pondering using fractional pass numbers in the future to represent "replace" passes.
        // In case we encounter a fractional pass like 3.xyz, the next pass number will be 4 (not 4.xyz)
        return Math.floor(passNumber) + 1;
    }
}
