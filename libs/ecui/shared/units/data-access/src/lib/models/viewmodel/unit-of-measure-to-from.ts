import { Unit } from './unit';

export class UnitOfMeasureToFrom {
  toCode: string;
  toFactor: number;
  fromFactor: number;
  toPower: number;

  isNumeric(text: string): boolean {
    if (!text || text.length === 0) {
      return false;
    }

    const firstChar = text[0];
    return firstChar >= '0' && firstChar <= '9';
  }

  /* we wil generate a definition in a very simple consistent way
    which will be something like "3*ft/1"

  */

  toDefinition(): string {
    const multChar = '*';
    const divChar = '/';

    const toFactor = this.toFactor || 1;
    const fromFactor = this.fromFactor || 1;
    const toCode = this.toCode || '';

    let definition = '';
    definition += toFactor;

    if (toCode) {
      definition += multChar + toCode;
      if (this.toPower) {
        definition += "^" + this.toPower;
      }

      definition += divChar + fromFactor;
    }

    return definition;
  }

  /* technically a unit definition should be completely free-form, but for
     now we will assume a normalized 3 part definition for simple types so we don't
     have to write a full parser (yet), so

  1 yd = 3 ft

  "3*ft/1"
  or
  "ft*3/1"


  12 in = 1 ft

  "1*ft/12"
  or
  "ft*1/12"

  */

  fromDefinition(definition: string, uomsCheck: Unit[]): boolean {
    this.toCode = '';
    this.toFactor = 1;
    this.fromFactor = 1;
    this.toPower = 0;

    const multChar = '*';
    const divChar = '/';
    const powChar = '^';
    //let definition = this.definition;

    // this is some primitive parsing tha handles basic definition format
    if (definition) {
      const partMult = definition.split(multChar);
      if (partMult.length > 1) {
        if (this.isNumeric(partMult[0])) {
          this.toFactor = parseFloat(partMult[0]);
          const partDiv = partMult[1].split(divChar);
          this.toCode = partDiv[0];
          if (partDiv.length > 1) {
            this.fromFactor = parseFloat(partDiv[1]);
          }
        } else if (this.isNumeric(partMult[1])) {
          this.toFactor = parseFloat(partMult[1]);
          const partDiv = partMult[0].split(divChar);
          this.toCode = partDiv[0];
          if (partDiv.length > 1) {
            this.fromFactor = parseFloat(partDiv[1]);
          }
        }
      } else {
        const partDiv = definition.split(divChar);
        if (this.isNumeric(partDiv[0])) {
          this.fromFactor = parseFloat(partDiv[0]);
          if (partDiv.length > 1) {
            this.toCode = partDiv[1];
          }
        } else {
          this.toCode = partDiv[0];
          if (partDiv.length > 1) {
            this.fromFactor = parseFloat(partDiv[1]);
          }
        }
      }
    }

    const partsPower = this.toCode.split(powChar);
    if (partsPower.length > 1) {
      this.toPower = parseInt(partsPower[1]);
      this.toCode = partsPower[0];
    }

    if (!uomsCheck) {
      return true;
    }

    if (this.toCode === '') {
      return true;
    }

    for (let ix = 0; ix < uomsCheck.length; ++ix) {
      const uom = uomsCheck[ix];

      if (uom.code === this.toCode) {
        return true;
      }

      if (uom.aliasCodes === this.toCode) {
        return true;
      }
    }

    return false;
  }
}
