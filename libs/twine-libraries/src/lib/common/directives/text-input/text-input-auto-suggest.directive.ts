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
        var find = changes["findMatches"];
        if(find && find.firstChange)
            this.onInput();
    }

  /**
   * A function that can find suggestions based on the provided input string.
   */
  @Input("text-input-auto-suggest") findSuggestions: (value: string) => any[];

  suggestions: any[];

  @HostListener("input") onInput() {
    this.suggestions = this.findSuggestions(this._hostElement.value);
  }
}
