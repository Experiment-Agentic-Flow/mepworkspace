import { Component, Input, ViewChild } from "@angular/core"
import { TextInputLogic } from "./TextInputLogic"
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent"

@Component({
    selector: "text-input-error",
    templateUrl: "./TextInputErrorComponent.html",
    styleUrls: [
        "./TextInputErrorComponent.css"
    ]
})
export class TextInputErrorComponent {
    @ViewChild(ErrorMessagesComponent, { static: true }) errorMessagesComponent: ErrorMessagesComponent;
    @Input() id: string;
    @Input() textInput: TextInputLogic;

    get errorMessage(): string {
        let message = "default";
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
