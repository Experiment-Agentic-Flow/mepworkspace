import { EventEmitter } from "@angular/core"
import { Observable } from "rxjs"
import { FieldUtils, FormatParse } from "@hcworkspace/ecui/utils-common";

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
        let match = this.items.find(i => i.toString().trim().trimExtraSpaces() === text);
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
        return this.items.find(i => FieldUtils.sameLocaleLowerCase(i.toString(), lower));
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
        });
        // But don't sort here
    }

    findItem(name: string): UnitSearchType {
        return this.items.find(i => i.toString().includes(name));
    }

    matchItem(name: string): UnitSearchType {
        // It returns the matched item
        return this.items.find(i => i.toString() ===name);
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
      return this.items.find(i => i.toString().includes(codeOrName));
  }

  matchItem(codeAndName: string): CodeAndNameSearchType {
      // It returns the matched item
      return this.items.find(i => i.toString() === codeAndName);
  }

  matchItemCode(code: string): CodeAndNameSearchType {
    // It returns the matched item
    return this.items.find(i => i.namedValue.code === code);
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

export class CodeNumberAndNameSearchType implements ISearchType {
  constructor(public readonly namedValue: { code: number, order: number, name: string  }, public readonly text: string) {
      this.namedValue = namedValue;
  }

  toString(): string {
      return this.text;
  }

  getValue() { return this.namedValue.code; }

  getValueText() { return FormatParse.getFormattedNumberText(this.namedValue.code, "V8:Z+"); }          
}

export class CodeNumberAndNameSearchProvider<T> extends SearchProvider {
  private formatForCodeNumber = "V8:Z+";
  private items = new Array<CodeNumberAndNameSearchType>();
  
  formatCodeAndName(code: number, name: string) {
    let codeText = FormatParse.getFormattedNumberText(code, this.formatForCodeNumber);
    return codeText + "\t" + name;
  }

  get hasItems() { return this.items.length > 0; }

  setItems(values: Array<{ code: number, order: number, name: string }>) {
      this.items.clear();
      this.suggestions.clear();

      values.sort((cn1: {order: number}, cn2: {order: number}) => { 
        return (cn1.order - cn2.order);
      });
      
      values.forEach(v => {
           const nst = new CodeNumberAndNameSearchType(v, this.formatCodeAndName(v.code, v.name));
           this.items.push(nst);
           this.suggestions.push(nst);
      });
  }

  findItem(codeOrName: string): CodeNumberAndNameSearchType {
      return this.items.find(i => i.toString().includes(codeOrName));
  }

  matchItem(codeNumberAndName: string): CodeNumberAndNameSearchType {
      // It returns the matched item
      return this.items.find(i => i.toString() === codeNumberAndName);
  }

  matchItemCode(code: number): CodeNumberAndNameSearchType {
    // It returns the matched item
    return this.items.find(i => i.namedValue.code === code);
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

  getSelectedObject(selected: SuggestionSelection): { code: number, order: number, name: string } {
    return (selected.suggestion as CodeNumberAndNameSearchType).namedValue;
  }

  getSelectedValue(selected: SuggestionSelection): string {
      return FormatParse.getFormattedNumberText((selected.suggestion as CodeNumberAndNameSearchType).namedValue.code, this.formatForCodeNumber);
  }

  getEnteredValue(entered: string): string {
      let found = this.matchItem(entered);
      if (!found) {
          const code = FormatParse.parseFloatFromFormat(entered, this.formatForCodeNumber);
          found = this.matchItemCode(code);
      }

      return found ? found.text : undefined;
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

  matchItemText(item: CodeNumberAndNameSearchType, input: string) {
    if ( ! item)
      return false;
    
    let text = item.toString();
    text = FieldUtils.toLocaleLowerCase(text);
    return text.includes(input);
  }
}
