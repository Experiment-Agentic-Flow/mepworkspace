import { Component, Input, Output, EventEmitter, ElementRef, ViewChild } from "@angular/core";
import { TextInputValidatorBase } from "../../directives/text-input/text-input-validator-base";
import { SelectedItemDataSourceComponent } from "../../data-sources/selected-item-data-source/selected-item-data-source.component";

/**
 * A simple text input control that provides a list of suggestioned options.
 */
@Component({
  selector: "simple-text-input-with-auto-suggest-options",
  templateUrl: "./simple-text-input-with-auto-suggest-options.component.html",
  styleUrls: ["./simple-text-input-with-auto-suggest-options.component.css"]
})
export class SimpleTextInputWithAutoSuggestOptionsComponent {

  @ViewChild('input', { read: ElementRef, static: false }) input: ElementRef

  @Input() id: string;

  /**
   * A function that is capable for formatting a provided object to a string for display.
   * 
   * This formatter should handle the objects returned from the getSuggestions input. 
   */
  @Input() formatter: (value: any) => string;

  /**
   * A function that receives a string and should use that string to provide a 
   * collection of suggested options.
   */
  @Input() getSuggestions: (value: string) => any[];

  /**
   * If true, a box shadow is added to the input to make it appear as if it floats above the page.
   */
  @Input() isFloating: boolean;

  /**
   * Occurs when an option is selected.
   */
  @Output() optionSelected = new EventEmitter<any>();

  /**
   * Gets the constant value for the attribute that indicates an error.
   */
  // get errorAttribute(): string {
  //   return TextInputValidatorBase.ErrorAttribute;
  // }

  focus(): void {
    let element = this.input.nativeElement;

    if (element) {
      element.focus();
    }
  }

  // For a simple control, we really don't want to have logic like this not in the template,
  // but since Angular doesn't support lambdas in template yet, it is what it is.
   findMatch(item: any): boolean {
    return this.input.nativeElement.value.toLowerCase() === this.formatter(item).toLowerCase();
  }
}
