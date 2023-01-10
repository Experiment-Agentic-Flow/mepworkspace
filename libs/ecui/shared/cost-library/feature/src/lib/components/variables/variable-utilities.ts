import { Variable } from 'libs/ecui/shared/formulas/feature/src/lib/dto/variable';
import { TranslocoService } from '@ngneat/transloco';
import { FieldPath, FieldUtils, FormatParse } from "@hcworkspace/ecui/utils-common";

// TODO: need to move this to Formula
// these are bit flags,
export enum FormulaLanguage {
  None = 0,
  CSharp = 1,
  VisualBasic = 2
}

export class VariableUtilities {
    // tslint:disable: no-bitwise
    constructor(private translation: TranslocoService) {
    }

    private regexPattern = "^[^\.]+$"; //disallowing variable names from having periods (in part because of the ".ChoiceName" feature of the formula engine)

    private keywordsCSharp = [
        "bool",
        "continue",
        "else",
        "else if", // catch sequnece of keywords that are problematic
        "exception",
        "foreach",
        "int",
        "is",
        "value",
        "var",
    ];

    // when checking VB code, need to capitalize these keywords
    private keywordsCSharpAndVB = [
        "catch",
        "const",
        "continue",
        "decimal",
        "do",
        "double",
        "enum",
        "event",
        "exception",
        "false",
        "finally",
        "get",
        "if",
        "let",
        "long",
        "new",
        "object",
        "operator",
        "out",
        "private",
        "protected",
        "public",
        "return",
        "set",
        "short",
        "this",
        "throw",
        "true",
        "using",
        "void",
        "when",
        "where",
        "while",
        "with",
    ];

    // when checking VB code, need to capitalize these keywords
    private keywordsVB = [
        "and",
        "as",
        "each",
        "dim",
        "end",
        "elseif",
        "exit",
        "function",
        "integer",
        "loop",
        "next",
        "not",
        "of",
        "on",
        "or",
        "property",
        "stop",
        "sub",
        "then",
        "widening",
    ];

    public validateNameOnKey(variable: Variable, nameToValidate: string): { errorCode: string, errorArgs: object } {
        const variableNameMax = Variable.constraints.name.maxLength

        let variableName = nameToValidate;
        if (variableName === undefined)
            variableName = "";
        else
            variableName = variableName.trim();

        if (variableName.length > variableNameMax) {
            return { errorCode: "fieldMustBeFewerChars", errorArgs: { maxLength: variableNameMax } };
        }
                
        if (this.regexPattern) {
            if (!variableName.match(this.regexPattern))
                return { errorCode: "formulaVariableNameInvalid", errorArgs: {} };
        }

        // require first char be a letter.  Not sure really how important that is, but for now going to enforce it
        const variableNameAscii128 = variableName.removeDiacritics();
        const firstChar = variableNameAscii128.charAt(0);
        if (!firstChar.match(/[A-Za-z]/))
            return { errorCode: "formulaVariableNameInvalid", errorArgs: {} };
        
        return { errorCode: "", errorArgs: {} };
    }

    public validateName(variable: Variable, nameToValidate: string, variables: Variable[], language= FormulaLanguage.CSharp): { errorCode: string, errorArgs: object } {
        if (variables === undefined)
            variables = [];

        let variableName = nameToValidate;
        if (variableName === undefined)
            variableName = "";
        else
            variableName = variableName.trim();

        if (variableName.length == 0)
            return { errorCode: "fieldIsRequired", errorArgs: {} };


        if (language === undefined)
            language = 0;

        variables = [...variables];
        variables.remove(variable);

        // check if variable name is duplicate

        const existing = variables.firstOrDefault(v => v.name === variableName);

        if (existing)
            return { errorCode: "formulaVariableNameExists", errorArgs: {} };

        // now check if variable follows rules
        // some of this is speculative at the moment - ideally we want to let as much flexibility in naming

        if (this.regexPattern) {
            if (!variableName.match(this.regexPattern))
                return { errorCode: "formulaVariableNameInvalid", errorArgs: {} };
        }

        // require first char be a letter.  Not sure really how important that is, but for now going to enforce it
        const variableNameAscii128 = variableName.removeDiacritics();
        const firstChar = variableNameAscii128.charAt(0);
        if (!firstChar.match(/[A-Za-z]/))
            return { errorCode: "formulaVariableNameInvalid", errorArgs: {} };

        if (language & FormulaLanguage.CSharp) {
            const keys = [...this.keywordsCSharp, ...this.keywordsCSharpAndVB];
            const keyMatch = keys.firstOrDefault(key => variableName === key);

            if (keyMatch) {
                return { errorCode: "formulaVariableNameIsKeyword", errorArgs: {} };
            }
        }

        if (language & FormulaLanguage.VisualBasic) {
            const keys = [...this.keywordsVB, ...this.keywordsCSharpAndVB];

            const keyMatch = keys.firstOrDefault(key => { const keyCap = FieldUtils.toLocaleUpperCase(key.charAt(0)) + key.slice(1); return variableName === keyCap; });

            if (keyMatch) {
                return { errorCode: "formulaVariableNameIsKeyword", errorArgs: {} };
            }
        }

        return { errorCode: "", errorArgs: {} };
    }
  // We have decided for now to not do validation of min/max/init.  Maybe revisit someday.
  /*
  public validateMinMaxInit(minimum: number, maximum: number, init: number, fieldNameOfChange: string): { errorCode: string, errorArgs: object } {
        const haveMinimum = minimum != undefined && minimum > 0;
        const haveMaximum = maximum != undefined && maximum > 0;
        const haveInitialValue = init != undefined;
        const changedInitValue = fieldNameOfChange == FieldPath.nameof<Variable>("default");
        const changedMinimum = fieldNameOfChange == FieldPath.nameof<Variable>("minimum");
        const changedMaximum = fieldNameOfChange == FieldPath.nameof<Variable>("maximum");

        let minmax = (haveMinimum && haveMaximum && minimum > maximum);
        let minInit = (haveMinimum && haveInitialValue && init < minimum);
        let maxInit = (haveMaximum && haveInitialValue && init > maximum);

        let errorCode = "";
        if (changedInitValue && minInit)
          errorCode = "initialValueBelowMinimum";
        else if (changedMinimum && minInit)
          errorCode = "minimumAboveInitialValue";
        else if (changedInitValue && maxInit)
          errorCode = "initialValueAboveMaximum";
        else if (changedMaximum && maxInit)
          errorCode = "maximumBelowInitialValue";
        else if (minmax)
          errorCode = "maximumBelowMinimum";

      return { errorCode: errorCode, errorArgs: {} };
    }
*/
    public createDefaultName(existingVariables: Variable[], defaultNameFormat?: string): string {
        const replacement = "[[index]]";
        const key = "defaultNameFormat";

        if (!defaultNameFormat)
            defaultNameFormat = this.translation.translate('costLibrary.variables.' + key) ?? "Variable [[index]]";

        if (existingVariables === undefined)
            existingVariables = [];

        // this is bailout code in case of a malformed  _defaultNameFormat for some language
        const malformed = defaultNameFormat.indexOf(replacement) === -1;

        let variableName: string;

        // first try using the row number we are adding.  SO if the new variable is the third one, it will be "Variable 3"
        let index = existingVariables.length + 1;
        let indexText = FormatParse.getFormattedNumberText(index, '');
        if (malformed)
            variableName = defaultNameFormat + indexText;
        else
            variableName = defaultNameFormat.replace(replacement, indexText);

        // if the row-number name is already used, then find the first indexed name that is unused
        if (existingVariables.firstOrDefault(v => v.name === variableName)) {
            index = 0;
            do {
                ++index;
                indexText = FormatParse.getFormattedNumberText(index, '');
                if (malformed)
                    variableName = defaultNameFormat + indexText;
                else
                    variableName = defaultNameFormat.replace(replacement, indexText);

            } while (existingVariables.firstOrDefault(v => v.name === variableName));
        }
        return variableName;
    }
}



