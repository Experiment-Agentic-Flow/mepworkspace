export { ErrorMessagesComponent } from "../../../../../libs/twine-libraries/src/lib/common/errormessages/ErrorMessagesComponent";
/*
import { Component, Input, Output, ChangeDetectorRef, EventEmitter } from "@angular/core"
import { ErrorStringFromTemplate } from "../../common/localization/ErrorStringFromTemplate"

@Component({
    selector: "error-messages",
    templateUrl: "./ErrorMessagesComponent.html"
    //styleUrls: [
    //    './EstimatesHeaderComponent.css'
    //]
})
export class ErrorMessagesComponent {
    @Input() errorId: string;
    @Output() errorText = new EventEmitter<string>();

    public dummy: string;
    public maxLength: number;
    public minimumValue: number;
    public maximumValue: number;
    public assetType: string;

    constructor(private _changeDetectorRef: ChangeDetectorRef) {
        this.dummy = "";
        this.assetType = "";
        this.maxLength = 100;
        this.minimumValue = 0;
        this.maximumValue = 0;
    }

    get(id: string, args: object | string[] = {}): string {
        if (!id)
            return "";

        return ErrorStringFromTemplate.get(id, args);

        // for some reason this has stopped working

        // if (!args)
        //     args = {};
        // else if (Array.isArray(args)) { // not even sure if we really want to support array here TODO: decide
        //     // convert array to an object
        //     let argsObject = {};
        //     for (let ix = 0; ix < args.length; ++ix) {
        //         argsObject["arg" + ix] = args[ix];
        //     }

        //     args = argsObject;
        // }

        // //push the arg properties into this
        // for (let propertyName in args) {
        //     let argValue = args[propertyName];
        //     this[propertyName] = argValue;
        // }

        // this._changeDetectorRef.detectChanges();
        // let element = document.getElementById(id);
        // let message: string;

        // if (!element) {
        //     message = id + " " + args.toString();
        // } else {
        //     if (!element.hidden) {
        //         // TODO log this?
        //     }

        //     message = element.innerText;
        //  }

        // return message;

    }

    acquire(id: string, args: object = {}, callback: (string) => void): void {

        //push the arg properties into this
        for (let propertyName in args) {
            let argValue = args[propertyName];
            this[propertyName] = argValue;
        }

        this._changeDetectorRef.detectChanges();
        let element = document.getElementById(id);
        let message = "???"

        if (element) {
            if (!element.hidden) {
                // TODO log this?
            }

            message = element.innerText;
            for (let propertyName in args) {
                let argValue = args[propertyName];
                message = message.replace("[[" + propertyName + "]]", argValue.toString());
            }
            //message = message.replace("[[", "{");
            //message = message.replace("]]", "}");
        }

        callback(message);
    }

}
*/