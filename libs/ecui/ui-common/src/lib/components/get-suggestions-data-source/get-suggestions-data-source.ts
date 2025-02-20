import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
} from "@angular/core";


/**
 *
 */
@Component({ // TODOSS - not sure what the purpose of this component
    selector: "get-suggestions-data-source",
    template: "",
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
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
