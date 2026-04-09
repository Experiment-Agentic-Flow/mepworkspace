export enum PassType {
    Add = "add",
    Subtract = "subtract",
    Replace = "replace",
    Remove = "remove",
    Edit = "edit",
    Update = "update",
    Initial = "initial", // this is for cases where an EstimateItem starts with a non-zero Takeoff Qty. 
    New = "new" // not a real pass type, just for places where we don't have a pass yet
}

export class PassValue {
    public valueName?: string;
    public drawingId?: string;
    public annotationId?: string;

    constructor(
        public name: string,
        public unit: string,
        public value: number,
        valueName?: string, // this is for variables with choices
        drawingId?: string,
        annotationId?: string) {
          
        if (valueName)
            this.valueName = valueName;

        if (drawingId)
            this.drawingId = drawingId;

        if (annotationId)
            this.annotationId = annotationId;
    }    
}

export class Pass {
    static passNumberFieldNamePrefix = "passNumber_";

    passNumber: number;
    type: PassType;
    remark: string;
    formulaId: string;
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
      return Pass.passNumberFieldNamePrefix + passNumber?.toString().replace(".", "_");      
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
      const pass = new Pass(cloneFrom.type, cloneFrom.passNumber);
      pass.remark = cloneFrom.remark;
      if (cloneFrom.values) {
        cloneFrom.values.forEach(v => {
          pass.values.push(new PassValue(v.name, v.unit, v.value, v.valueName, v.drawingId, v.annotationId))
        });
      } 

      pass.result = new PassValue(cloneFrom.result.name, cloneFrom.result.unit, cloneFrom.result.value, cloneFrom.result.valueName, cloneFrom.result.drawingId, cloneFrom.result.annotationId);
      pass.formulaId = cloneFrom.formulaId;
      
      return pass;
    }
}

export class PassTable {
    passes: Pass[];
    
    // optional place to keep track of a current pass
    public currentPassIndex: number;
    public get currentPass() { return this.passes[this.currentPassIndex]; }
    public estimateId: string;

    constructor(passesByNumber?: { [passNumberAsString: string]: Pass }) {
        this.passes = []

        if (passesByNumber)
          this.passes = PassTable.loadPassesByNumber(passesByNumber);
    }

    public getTotal(unit: string, doUnitConversion: (value: number, fromUnit: string, toUnit: string) => number): number {
        let passes = this.getContributingPasses();
        return PassTable.getTotal(passes, unit, doUnitConversion);
    }

    public static getTotal(passes: Pass[], unit: string, doUnitConversion: (value: number, fromUnit: string, toUnit: string) => number): number | undefined {
        let total = 0;      
        let conversionFailed = false;
        passes.forEach(pass => {
            if (pass.type == PassType.Initial || pass.type == PassType.Edit || pass.type == PassType.Update) {
                if (pass.result.unit === unit) {
                    total = pass.result.value;
                    conversionFailed = false;
              } else {
                  const converted = doUnitConversion(pass.result.value, pass.result.unit, unit);
                  if (converted == undefined)
                      conversionFailed = true;
                  else
                      total = converted;
              }
            } else if (pass.type == PassType.Add || pass.type == PassType.Subtract) {
                let increment = 0;
                if (pass.result.unit === unit) {
                    increment = pass.result.value;
                } else {
                    const converted = doUnitConversion(pass.result.value, pass.result.unit, unit);
                    if (converted == undefined)
                        conversionFailed = true;
                    else
                        increment = converted;
                }

                if (pass.type === PassType.Subtract)
                    increment = -increment;

                total += increment;
            }
        });

        return conversionFailed ? undefined : total;
    }

    public getContributingPasses(): Pass[] {
      return PassTable.getContributingPasses(this.passes);
    }

    public static getContributingPasses(passes: Pass[]): Pass[] {
      const contributing: Pass[] = [];

      // go through passes in reverse
      for (let ix = passes.length; ix; --ix) {
          const pass = passes[ix-1];
          if (pass.type !== PassType.New)
            contributing.push(pass);

          if (pass.type == PassType.Initial || pass.type == PassType.Edit || pass.type == PassType.Update)
              break;
      }

      return contributing.reverse();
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

    public static getNextPassNumber(passesByNumber: { [passNumberAsString: string]: Pass }): number {
      let passNumber = 0;
      Object.values(passesByNumber).forEach(pass => { 
          if (passNumber < pass.passNumber) 
              passNumber = pass.passNumber;
      });

      // I am pondering using fractional pass numbers in the future to represent "replace" passes.
      // In case we encounter a fractional pass like 3.xyz, the next pass number will be 4 (not 4.xyz)
      return Math.floor(passNumber) + 1;
    }


    public addPass(passType: PassType, passRemark: string, values: {name: string, unit: string, value: number, valueName?: string, drawingId?: string, annotationId?: string}[], result: {name: string, unit: string, value: number}): Pass {
        const pass = this.createNewPass(passType, passRemark, values, result);
        return pass;
    }

    public removePass(passNumber: number): boolean {
        let existing = this.passes.find(p => p.passNumber === passNumber); 
        if (existing)
            this.passes.remove(existing);
      
        return existing ? true : false;
    }

    public replacePass(passNumber: number, passType: PassType, passRemark: string, formulaId: string, values: {name: string, unit: string, value: number, valueName?: string, drawingId?: string, annotationId?: string}[], result: {name: string, unit: string, value: number}): Pass {
      const pass = new Pass(passType, passNumber);
      pass.remark = passRemark;
      pass.values = values.map(v => new PassValue(v.name, v.unit, v.value, v.valueName, v.drawingId, v.annotationId));
      pass.result = new PassValue(result.name, result.unit, result.value);
      pass.formulaId = formulaId;
      let existing = this.passes.find(p => p.passNumber === passNumber); 
      if (existing) {
        this.passes.replace(existing, pass);
      }
      return pass;
    }    

    get passesByNumber(): { [passNumberAsString: string]: Pass } { 
      const passesByNumber: { [passNumberAsString: string]: Pass } = {};

      this.passes.forEach(pass => {
        const passKey = Pass.composePassNumberFieldName(pass.passNumber);
        passesByNumber[passKey] =pass;
      });

      return passesByNumber;
    }   
    
    set passesByNumber(value: { [passNumberAsString: string]: Pass }) { 
      this.passes = PassTable.loadPassesByNumber(value);    
    }
  }
