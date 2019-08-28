export { TextInputErrorComponent } from "../../../../../libs/twine-libraries/src/lib/common/textinput/TextInputErrorComponent";
/*
import { Component, Input, ViewChild } from "@angular/core"
import { TextInputLogic } from "./TextInputLogic"
import { ErrorMessagesComponent } from "../../common/components/ErrorMessagesComponent"

@Component({
    selector: "text-input-error",
    templateUrl: "./TextInputErrorComponent.html",
    styleUrls: [
        "./TextInputErrorComponent.css"
    ]
})
export class TextInputErrorComponent {
    @ViewChild(ErrorMessagesComponent) errorMessagesComponent: ErrorMessagesComponent; 
    @Input() id: string;
    @Input() textInput: TextInputLogic;

    get errorMessage(): string {
        let message = "";
        let code = this.textInput.errorCode;
        if (code) {
            let args = this.textInput.errorArgs;

            if (this.errorMessageGetter)
                message = this.errorMessageGetter(code, args);
            else // fallback
                message = code + (args ? " " + args.toString() : "");
        }

        return message;
    }

    errorMessageGetter = (code: string, args: object | string[] = []) => {
        let message = this.errorMessagesComponent.get(code, args);
        return message;
    };
}
*/
