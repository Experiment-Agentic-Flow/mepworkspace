export class BaseInputLogic {
    focused = false;

    // Error message
    errorCode = "";
    errorArgs: object | string[];
    get hasError() { return this.errorCode.length > 0; }

    // (ED 020619) TODO: Seems like this sort of thing should be handled via CSS and applying a class. Inline styling is hard to maintain.
    get borderBottom() {
        if (this.hasError)
            return "3px solid #E72B2D";
        return this.focused ? "3px solid #009AD9" : "3px solid white";
    }
}
