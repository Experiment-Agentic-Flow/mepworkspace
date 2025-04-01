import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { ISearchType, SearchProvider, SuggestionSelection } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

export class FormulaSearchType implements ISearchType {
    constructor(public readonly namedValue: Formula, public readonly text: string) {
        this.namedValue = namedValue;
    }

    toString(): string {
        return this.text;
    }

    getValue() { 
      return this.namedValue; 
    }

    getValueText() { return this.namedValue.name; }        

}

export class FormulaSearchProvider extends SearchProvider {
    private items = new Array<FormulaSearchType>();

    get hasItems() { return this.items.length > 0; }

    setItems(value: Array<Formula>, noSortNeeded: boolean = false) {
        this.items.clear();
        this.suggestions.clear();

        if ( ! noSortNeeded) {
            value.sort((a, b)=> FieldUtils.compareStrings(a.name, b.name));
        }
        
        value.forEach(v => {
            const fst = new FormulaSearchType(v, v.name);
            this.items.push(fst);
            this.suggestions.push(fst);
        });
        // But don't sort here
    }

    findItem(name: string): FormulaSearchType {
        return this.items.firstOrDefault(i => i.toString().includes(name));
    }

    matchItem(name: string): FormulaSearchType {
        // It returns the matched item
        return this.items.firstOrDefault(i => i.toString()===name);
    }

    // Reload suggestions for showing them all
    reloadSuggestions(noSortNeeded: boolean = false) {
        this.suggestions.clear();
        this.items.forEach(item => this.suggestions.push(item));
        // And there
    }

    get canEdit() { return true; }

    getSelectedValue(selected: SuggestionSelection): string {
        // formula's name
        return (selected.suggestion as FormulaSearchType).text;
    }

    getSelectedObject(selected: SuggestionSelection): any {
        // return the formula
        return (selected.suggestion as FormulaSearchType).namedValue;
    }

    getEnteredValue(entered: string): string {
        // const found = this.findItem(entered);
        const found = this.matchItem(entered);
        return found? found.text : undefined;
    }

    suggest(input: string, id?: string): number {
        this.suggestions.clear();
        //if (input && input.length > 0)
            this.suggestImpl(input, id);
        
        //returning -ve value in case the input list has no items and search string is empty. 
        //To clear error like "noMatchesFound", on clearing the search string
        return !this.hasItems && input.length === 0 ? -1 : this.suggestions.length;
    }

    protected suggestImpl(input: string, id?: string) {
        //if (!this.hasItems)
        //    return;
        input = FieldUtils.toLocaleLowerCase(input);

        for (let i = 0; i < this.items.length; i++) {
            if (!input || FieldUtils.toLocaleLowerCase(this.items[i].toString()).indexOf(input) >= 0) {
                this.suggestions.push(this.items[i]);
            }
        }
    }
}