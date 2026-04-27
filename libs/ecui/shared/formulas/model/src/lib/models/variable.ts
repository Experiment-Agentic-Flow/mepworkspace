import { VariableChoice } from './variableChoice';

export enum RoundingOption {
  None,
  MustBeExact,
  RoundToNearest,
  RoundUp,
  RoundDown,
}

export class Variable {
  static constraints = {
    name: { maxLength: 300 },
    value: { maxLength: 15 }
  };

  id: string;
  order: number;
  isDeleted: boolean;
  name: string;
  unit: string;
  note: string;
  initialValue: number;
  minimum: number;
  maximum: number;
  rounding: RoundingOption;
  choices: VariableChoice[];
  //variableType: AssemblyVariableType;
  //updateVariable: boolean;
  constructor(id = '', name = '', unit = '', choices?: VariableChoice[]) {
    this.id = id;
    this.name = name;
    this.unit = unit;
    this.choices = choices ?? [];
  }

  static clone(variable: Variable): Variable {
    const nv = new Variable();
    Object.assign(nv, variable);
    if (variable.choices) {
      nv.choices = variable.choices.map((c) => {
        const nc = new VariableChoice();
        Object.assign(nc, c);
        return nc;
      });
    }

    return nv;
  }

  static toVariableValue(variable: Variable): VariableValue {
    const initialValue = variable.initialValue ?? 0;
    const vv = new VariableValue(variable.name, initialValue, variable.unit);
    if (variable.choices && variable.choices.length) {
      const choice = Variable.getChoiceByRoundingOption(variable.choices, RoundingOption.RoundToNearest, initialValue);
      if (choice) {
        vv.value = choice.code;
        vv.valueName = choice.name;
      }
    }

    return vv;
  }

  static hasMinimum(variable: Variable): boolean {
    if (!variable) {
      return false;
    }

    if (variable.minimum === undefined) {
      return false;
    }

    // this is the rule, which is not intuitive.  It would be nicer if we had a better way to handle this,
    // but that would require better UI.  Maybe someday, and then we can improve this method.
    return !(variable.minimum === 0 && variable.maximum === 0);
  }

  static hasMaximum(variable: Variable): boolean {
    if (!variable) {
      return false;
    }

    if (variable.maximum === undefined) {
      return false;
    }

    // this is the rule, which is not intuitive.  It would be nicer if we had a better way to handle this,
    // but that would require better UI.  Maybe someday, and then we can improve this method.
    return !(variable.minimum === 0 && variable.maximum === 0);
  }

  static getChoiceByRoundingOption (choices: VariableChoice[], mode: RoundingOption, value: number): VariableChoice {
    let choiceMatch: VariableChoice;

    if (choices.length == 0 || mode == RoundingOption.None) {
      return undefined;
    }

    if (mode == RoundingOption.MustBeExact) {
      choiceMatch = choices.find(vc => vc.code == value);
    } else {
      if (choices.length == 1) {
        choiceMatch = choices[0];
      } else {
        // for all rounding modes, exact wins
        choiceMatch = choices.find(vc => vc.code == value);
        if ( ! choiceMatch) {
          const sortedChoices = [...choices];
          sortedChoices.sort((c1, c2) => c1.code - c2.code);

          if (value < sortedChoices[0].code) {
            choiceMatch = sortedChoices[0];
          } else if (value > sortedChoices.last().code) {
            choiceMatch = sortedChoices.last();
          } else {
            for (let ix = 0; ix < sortedChoices.length - 1; ++ix) {
              let low = sortedChoices[ix];
              let high = sortedChoices[ix + 1];

              if (value > low.code && value < high.code) {
                // we are between low and high (exact was covered earlier)
                if (mode == RoundingOption.RoundDown) {
                  choiceMatch = low;
                } else if (mode == RoundingOption.RoundUp) {
                  choiceMatch = high;
                } else {
                  if (value < low.code + (high.code - low.code) / 2) {
                    choiceMatch = low;
                  } else {
                    choiceMatch = high;
                  }
                }
                break;
              }
            }
          }
        }
      }
    }

    return choiceMatch;
  }
}

export class VariableValue {
  name: string;
  value: number;
  valueName: string;
  unit: string;
  drawingId: string;
  annotationId: string;

  constructor(name: string, value: number, unit: string, valueName?: string, drawingId?: string, annotationId?: string) {
    this.name = name;
    this.unit = unit;
    this.value = value;
    if (valueName) {
      this.valueName = valueName;
    }
    if (drawingId) {
      this.drawingId = drawingId;
    }
    if (annotationId) {
      this.annotationId = annotationId;
    }
  }

  static same(variableValue1: VariableValue, variableValue2: VariableValue) {
    if ((variableValue1.value ?? 0) != (variableValue2.value ?? 0)) {
      return false;
    }

    if ((variableValue1.unit ?? "") != (variableValue2.unit ?? "")) {
      return false;
    }

    if ((variableValue1.valueName ?? "") != (variableValue2.valueName ?? "")) {
      return false;
    }

    if ((variableValue1.annotationId ?? "") != (variableValue2.annotationId ?? "")) {
      return false;
    }

    if ((variableValue1.drawingId ?? "") != (variableValue2.drawingId ?? "")) {
      return false;
    }

    return true;
  }
}

// export enum VariableFieldNames {

//   name = 'name',
//   unit = 'unit',
//   minimum = 'minimum',
//   maximum = 'maximum',
//   default = 'default',
//   variableTypeName = 'variableTypeName'
// }

// export enum AssemblyVariableType {
//   Dimensional,
//   //Specification
//}
