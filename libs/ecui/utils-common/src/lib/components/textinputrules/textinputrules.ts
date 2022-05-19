export enum TextInputRulesCharacterTest {
    None = 0,
    isAlphaNumericSpecials = 1,
    isAlphaNumericSpecials1 = 2,
    isAlphaNumericSpecials2 = 3,
    isAlphaNumericSpecials3 = 4,
    isControlCharacterFree = 5,
}

export class TextInputRules {
    constructor(public minLength: number | undefined, public maxLength: number | undefined, public characterTest: TextInputRulesCharacterTest = TextInputRulesCharacterTest.isControlCharacterFree) {
    }
}
