import { 
    Directive, 
    Input, 
    HostListener, 
    ElementRef,
    OnChanges,
    SimpleChanges
} from "@angular/core";
import { TextInputBase } from "./text-input-base";

/**
 * Attaches auto-suggestion logic to a targeted text input element.
 */
@Directive({
  selector: "[text-input-auto-suggest]",
  exportAs: "text-input-auto-suggest"
})
export class TextInputAutoSuggestDirective extends TextInputBase implements OnChanges  {
  
    constructor(hostElement: ElementRef) {
        super(hostElement);
    }
  
    ngOnChanges(changes: SimpleChanges) {
        var find = changes.findSuggestions;
        if(find && find.firstChange)
            this.onInput();
    }

  /**
   * A function that can find suggestions based on the provided input string.
   */
  @Input("text-input-auto-suggest") findSuggestions: (value: string) => any[];

  private _formatter: (value: any) => string;
    @Input("text-input-selected-item-formatter")
    set formatter(value: (value: any) => string) {
        this._formatter = value;
    }
    get formatter(): (value: any) => string {
        if(this._formatter)
            return this._formatter;

        return this.defaultFormatter;
    }

  /**
   * The array of current suggestions based on the input.
   */
  suggestions: any[];

  @HostListener("input") onInput() {
    this.suggestions = this.findSuggestions(this._hostElement.value);
  }
  
  /**
   * A default formatter that simply returns the string representation of the value.
   * @param value The value to format.
   */
  private defaultFormatter(value: any): string {
    if(value)
        return value.toString();

    return "";
}
}
