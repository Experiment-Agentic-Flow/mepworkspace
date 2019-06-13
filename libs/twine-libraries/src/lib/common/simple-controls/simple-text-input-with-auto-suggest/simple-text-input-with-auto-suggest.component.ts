import { Component, Input } from "@angular/core";
import { TextInputValidatorBase } from "../../directives/text-input/text-input-validator-base";

@Component({
  selector: "simple-text-input-with-auto-suggest",
  templateUrl: "./simple-text-input-with-auto-suggest.component.html",
  styleUrls: ["./simple-text-input-with-auto-suggest.component.css"]
})
export class SimpleTextInputWithAutoSuggestComponent {
  
  @Input() validator: (value: string) => string | undefined;
  @Input() formatter: (value: any) => string;
  @Input() getSuggestions: (value: string) => any[];

  selectedItem: any;

  get errorAttribute(): string {
      return TextInputValidatorBase.ErrorAttribute;
  }

  onInput(value: string): void {
    console.log("Input changed: " + value);
  }
}
