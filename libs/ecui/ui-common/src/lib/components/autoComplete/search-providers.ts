import { EventEmitter } from "@angular/core"
import { Observable } from "rxjs"
// tslint:disable-next-line: nx-enforce-module-boundaries
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Formula } from "libs/ecui/shared/formulas/feature/src/lib/dto/formula";
//import { TaxableOptions } from "@hcworkspace/ecui/ui-common";

export interface PlacesServiceClient {
    getPlaces(input: string): Observable<any>;
}

export interface ISearchType {
    toString(): string;
    getValue(): any;
    getValueText(): string;
}

export class SuggestionSelection {
    suggestion: ISearchType;
    sender: string;
}

// String type search for location from Google Places/etc.
export class PlaceSearchType implements ISearchType {
    private readonly name: string;

    constructor(name: string) {
        this.name = name;
    }

    toString(): string {
        return this.name;
    }

    getValue() { return this.name; }

    getValueText() { return this.name; }    
}

// TName must have name and id props
export class NameSearchType<T> implements ISearchType {
    public readonly namedValue: T;

    constructor(namedValue: T) {
        this.namedValue = namedValue;
    }

    toString(): string {
        return Object.throwIfUndefined(this.namedValue["name"]);
    }

    getValue() { return this.namedValue; }

    getValueText() { return this.namedValue["name"]; }        
}

export class SearchProvider {
    allItems = new Array<any>();

    suggestions = new Array<any>();

    // Event for suggestions suggested, empty or not
    suggested = new EventEmitter<string>();
    
    // Can a user edit suggestions?
    get canEdit() { return false; }

    // Get suggestions given an input and sender ID
    suggest(input: string, id?: string) { return 0; }

    reloadSuggestions(noSortNeeded: boolean = false) {
        if (this.allItems.length) {
            this.suggestions = [];
            this.allItems.forEach(i => this.suggestions.push(i));
        }
    }

    protected suggestImpl(input: string, id?: string) {}

    getSelectedValue(selected: SuggestionSelection): string {
        return undefined;
    }

    getSelectedObject(selected: SuggestionSelection): object {
        return undefined;
    }

    getEnteredValue(entered: string): string {
        return undefined;
    }
}

// This provider is ASYNC!
// Google Place Autocomplete API has to called on server side, or you'll get CORS-related error if on client side.
// TODO: Uncomment when used
/*export class PlaceSearchProvider extends SearchProvider {

    // this needs to be assigned by the user of this search to a service client that has a getPlaces() method, for example a ProjectServiceClient or something similar
    public client: PlacesServiceClient;

    suggest(input: string, id?: string) {
        // Don't clear suggestions in case some are BEING processed
        if (input !== undefined && this.client) {
            // Get suggestions if input and client are valid, even the former is empty
            this.suggestImpl(input, id);
        }

        // Return -1 for async op
        return -1;
    }

    protected suggestImpl(input: string, id?: string) {
        // Get suggestions from Google Places/etc
        // tslint:disable-next-line: deprecation
        this.client.getPlaces(input).subscribe(
            data => {
                // Now clear existing ones
                this.suggestions.clear();

                if (data) {
                    if (data.status === "OK") {
                        data.predictions.forEach(p => {
                            this.suggestions.push(new PlaceSearchType(p.description));
                        });
                        //console.log(`Got ${this.suggestions.length} suggestions for '${input}'`);
                    } else if (data.status !== "ZERO_RESULTS") {
                        console.log(`status=${data.status}`);
                        // Display error if any
                        if (data.error_message)
                            this.suggestions.push(new PlaceSearchType(data.error_message));
                    }
                }
                console.log(this.suggestions);
                // Fire up event
                this.suggested.emit(id);
            });
    }
}*/

// It's sync
// Type can be: T extends {id, name}
export class NameSearchProvider<T> extends SearchProvider {
    private items = new Array<NameSearchType<T>>();

    get hasItems() { return this.items.length > 0; }

    setItems(value: Array<T>, noSortNeeded: boolean = false) {
        this.items.clear();
        this.suggestions.clear();

        value.forEach(v => {
            const nst = new NameSearchType(v);
            this.items.push(nst);
            this.suggestions.push(nst);
        });

        if (!noSortNeeded) 
          this.sortSuggestions();
    }
    
    matchItem(name: string): NameSearchType<T> {
        if ( ! this.items)
          return undefined;

        // It returns the matched item
        let text = name.toString().trim().trimExtraSpaces();
        let match = this.items.firstOrDefault(i => i.toString().trim().trimExtraSpaces() === text);
        return match;
    }

    getEnteredValue(entered: string): string {
        // const found = this.findItem(entered);
        const found = this.matchItem(entered);
        return found ? found.toString() : undefined;
    }

    getEnteredId(entered: string): string {
        const found = this.matchItem(entered);
        // return the id
        return found ? found.getValue()['id'] : undefined;
    }
    
    getSelectedValue(selected: SuggestionSelection): string {
        return (selected.suggestion as NameSearchType<T>).toString();
    }

    getSelectedItem(selected: SuggestionSelection): T {
        return (selected.suggestion as NameSearchType<T>).getValue();
    }

    getSelectedObject(selected: SuggestionSelection): any {
      // return the formula
      return (selected.suggestion as NameSearchType<T>).namedValue;
    }

    addItem(entry: T) {
        this.items.push(new NameSearchType(entry));
    }

    findItem(name: string): NameSearchType<T> {
        const lower = FieldUtils.toLocaleLowerCase(name);
        return this.items.firstOrDefault(i => FieldUtils.sameLocaleLowerCase(i.toString(), lower));
    }

    // Reload suggestions for showing them all
    reloadSuggestions( noSortNeeded: boolean = false) {
        this.suggestions.clear();
        this.items.forEach(item => this.suggestions.push(item));
        if (!noSortNeeded) 
          this.sortSuggestions();
    }

    get canEdit() { return true; }

    suggest(input: string, id?: string): number {
        this.suggestions.clear();
        //if (input && input.length > 0)
            this.suggestImpl(input, id);
        return this.suggestions.length;
    }

    protected suggestImpl(input: string, id?: string) {
        if (!this.hasItems)
            return;

        const lowerInput = FieldUtils.toLocaleLowerCase(input);
        for (let i = 0; i < this.items.length; i++) {
            const lowerName = FieldUtils.toLocaleLowerCase(this.items[i].toString());
            // TODO: Hilite matching chars
            if (!lowerInput || lowerName.indexOf(lowerInput) > -1) {
                this.suggestions.push(this.items[i]);
            }
        }

        this.sortSuggestions();
    }

    private sortSuggestions() {
        this.suggestions.sort((a, b) => FieldUtils.compareStrings(a.toString, b.toString()));
    }
}

export class UnitSearchType implements ISearchType {
    constructor(public readonly namedValue: { code: string }, public readonly text: string) {
        this.namedValue = namedValue;
    }

    toString(): string {
        return this.text;
    }

    getValue() { return this.namedValue; }

    getValueText() { return this.namedValue.code; }

}

export class UnitSearchProvider extends SearchProvider {
    private items = new Array<UnitSearchType>();

    get hasItems() { return this.items.length > 0; }

    setItems(value: Array<{ code: string }>) {
        this.items.clear();
        this.suggestions.clear();

        // Sort units (by unit:() here; may sort here by type/system
        value.sort((a, b)=> FieldUtils.compareStrings(a.code, b.code));
        value.forEach(v => {
             const nst = new UnitSearchType(v, v.code);
             this.items.push(nst);
             this.suggestions.push(nst);

        //     if (v.abbreviations && v.abbreviations.length > 0) {
        //         const abbrs = v.abbreviations.split(',');
        //         abbrs.forEach(abbr => {
        //             let nst = new UnitSearchType(v, abbr);
        //             this.items.push(nst);
        //             this.suggestions.push(nst);
        //         });
        //     }
        });
        // But don't sort here
    }

    findItem(name: string): UnitSearchType {
        return this.items.firstOrDefault(i => i.toString().includes(name));
    }

    matchItem(name: string): UnitSearchType {
        // It returns the matched item
        return this.items.firstOrDefault(i => i.toString() ===name);
    }

    // Reload suggestions for showing them all
    reloadSuggestions(noSortNeeded: boolean = false) {
        this.suggestions.clear();
        this.items.forEach(item => this.suggestions.push(item));
        // And there
    }

    get canEdit() { return true; }

    getSelectedValue(selected: SuggestionSelection): string {
        // It stores unit's code, not id
        // Can use aliases
        return (selected.suggestion as UnitSearchType).text;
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
        return this.suggestions.length;
    }

    protected suggestImpl(input: string, id?: string) {
        if (!this.hasItems)
            return;

        input = FieldUtils.toLocaleLowerCase(input);
        for (let i = 0; i < this.items.length; i++) {
            if (!input || this.matchItemText(this.items[i], input)) {
                this.suggestions.push(this.items[i]);
            }
        }
    }

    matchItemText(item: UnitSearchType, input: string) {
      if ( ! item)
        return false;
      
      let text = item.toString();
      text = FieldUtils.toLocaleLowerCase(text);
      return text.includes(input);
    }
}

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

    setItems(value: Array<Formula>) {
        this.items.clear();
        this.suggestions.clear();

        value.sort((a, b)=> FieldUtils.compareStrings(a.name, b.name));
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


export class CodeAndNameSearchType implements ISearchType {
  constructor(public readonly namedValue: { code: string, name: string  }, public readonly text: string) {
      this.namedValue = namedValue;
  }

  toString(): string {
      return this.text;
  }

  getValue() { return this.namedValue.code; }

  getValueText() { return this.namedValue.code; }          
}

export class CodeAndNameSearchProvider<T> extends SearchProvider {
  private items = new Array<CodeAndNameSearchType>();

  get hasItems() { return this.items.length > 0; }

  setItems(values: Array<{ code: string, name: string }>) {
      this.items.clear();
      this.suggestions.clear();

      values.sort(FieldUtils.compareCodeAndName);
      values.forEach(v => {
           const nst = new CodeAndNameSearchType(v, v.code + " " + v.name);
           this.items.push(nst);
           this.suggestions.push(nst);
      });
  }

  findItem(codeOrName: string): CodeAndNameSearchType {
      return this.items.firstOrDefault(i => i.toString().includes(codeOrName));
  }

  matchItem(codeAndName: string): CodeAndNameSearchType {
      // It returns the matched item
      return this.items.firstOrDefault(i => i.toString() === codeAndName);
  }

  matchItemCode(code: string): CodeAndNameSearchType {
    // It returns the matched item
    return this.items.firstOrDefault(i => i.namedValue.code === code);
}

  // Reload suggestions for showing them all
  reloadSuggestions(noSortNeeded: boolean = false) {
      this.suggestions.clear();
      this.items.forEach(item => this.suggestions.push(item));
      // And there
  }

  get canEdit() { return true; }


  // getSelectedItem(selected: SuggestionSelection): T {
  //     return (selected.suggestion as NameSearchType<T>).getValue();
  // }

  getSelectedObject(selected: SuggestionSelection): any {
    return (selected.suggestion as NameSearchType<T>).namedValue;
  }

  getSelectedValue(selected: SuggestionSelection): string {
      return (selected.suggestion as CodeAndNameSearchType).namedValue.code;
  }

  getEnteredValue(entered: string): string {
      const found = this.matchItem(entered);
      return found? found.text : undefined;
  }

  suggest(input: string, id?: string): number {
      this.suggestions.clear();
      //if (input && input.length > 0)
          this.suggestImpl(input, id);
      return this.suggestions.length;
  }

  protected suggestImpl(input: string, id?: string) {
      if (!this.hasItems)
          return;

      input = FieldUtils.toLocaleLowerCase(input);
      for (let i = 0; i < this.items.length; i++) {
          if (!input || this.matchItemText(this.items[i], input)) {
              this.suggestions.push(this.items[i]);
          }
      }
  }

  matchItemText(item: CodeAndNameSearchType, input: string) {
    if ( ! item)
      return false;
    
    let text = item.toString();
    text = FieldUtils.toLocaleLowerCase(text);
    return text.includes(input);
  }
}