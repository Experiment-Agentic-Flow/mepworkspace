import { Component, Input, ViewChild, AfterViewInit } from "@angular/core";
import { TextInputOnChangeValidatorDirective } from "../../directives/text-input/text-input-on-change-validator.directive";

@Component({
  selector: "simple-text-input",
  templateUrl: "./simple-text-input.component.html",
  styleUrls: ["./simple-text-input.component.css"]
})
export class SimpleTextInputComponent implements AfterViewInit {

    @ViewChild("sourceInputValidator") input: TextInputOnChangeValidatorDirective;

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
