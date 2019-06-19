import { Component, Input, ViewChild } from "@angular/core"
// import { TextInputLogic } from "./TextInputLogic"
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent"
import { ComboBoxComponent } from "./ComboBoxComponent";

@Component({
    selector: "combo-box-error",
    templateUrl: "./ComboBoxErrorComponent.html",
    styleUrls: [
        "./ComboBoxErrorComponent.css"
    ]
})
export class ComboBoxErrorComponent {
    @ViewChild(ErrorMessagesComponent) errorMessagesComponent: ErrorMessagesComponent;
    @Input() id: string;
    @Input() errorCode: string;
    @Input() errorArgs: object | string[];
    @Input() hasError: boolean;

    get errorMessage(): string {
        let message = "";
        let code = this.errorCode;
        if (code) {
            let args = this.errorArgs;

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
