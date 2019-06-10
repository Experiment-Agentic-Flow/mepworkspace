import { Component, Input, ViewChild, AfterViewInit } from "@angular/core";
import { TextInputValidatorDirective } from "../../directives/text-input-validator.directive";

@Component({
  selector: "simple-text-input",
  templateUrl: "./simple-text-input.component.html",
  styleUrls: ["./simple-text-input.component.css"]
})
export class SimpleTextInputComponent implements AfterViewInit {

    @ViewChild("sourceInputValidator") input: TextInputValidatorDirective;

    private _validator: (value: string) => string | undefined;
    @Input()
    set validator(value: (value: string) => string | undefined) {
        this._validator = value;
        this.ngAfterViewInit();
    }

    ngAfterViewInit() {
        if(this.input)
            this.input.validator = this._validator;
    }
}
