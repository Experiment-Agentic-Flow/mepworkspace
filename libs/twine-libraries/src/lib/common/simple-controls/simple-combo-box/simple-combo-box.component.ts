import { Component, Input, ViewChild, AfterViewInit } from "@angular/core";
import { TextInputValidatorDirective } from "../../directives/text-input-validator.directive";

@Component({
  selector: "simple-combo-box",
  templateUrl: "./simple-combo-box.component.html",
  styleUrls: ["./simple-combo-box.component.css"]
})
export class SimpleComboBoxComponent implements AfterViewInit {
  @ViewChild("sourceInputValidator") input: TextInputValidatorDirective;

  private _validator: (value: string) => string | undefined;
  @Input()
  set validator(value: (value: string) => string | undefined) {
    this._validator = value;
    this.ngAfterViewInit();
  }

  @Input() itemsSource: any[];

  ngAfterViewInit() {
    if (this.input) this.input.validator = this._validator;
  }
}
