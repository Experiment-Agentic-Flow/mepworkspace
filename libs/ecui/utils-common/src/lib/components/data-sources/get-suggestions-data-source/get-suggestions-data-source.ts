import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    OnChanges,
    SimpleChanges
} from "@angular/core";


/**
 *
 */
@Component({
  // tslint:disable-next-line: component-selector
    selector: "get-suggestions-data-source",
    template: "",
    changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class GetSuggestionsDataSourceComponent /*implements OnChanges */ {

    constructor(private _cdr: ChangeDetectorRef) {}

    // ngOnChanges(changes: SimpleChanges) {
        // var getSuggestions = changes.getSuggestions;
        // if(getSuggestions && getSuggestions.currentValue !== getSuggestions.previousValue)

    // }

    @Input() getSuggestions: (value: string) => any[];

    private _suggestions: any[];
    get suggestions(): any[] {
        if(!this._suggestions)
            this.updateSuggestionsFor("");

        return this._suggestions;
    }

    /**
     * Updates the suggestions for the provided string value.
     * @param value The string value to get suggestions for.
     */
    updateSuggestionsFor(value: string) {
        this._suggestions = this.getSuggestions(value);
        this._cdr.markForCheck();
    }
}
