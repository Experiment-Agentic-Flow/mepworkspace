import { EventEmitter } from "@angular/core"
import { Observable } from "rxjs"
import { UnitDto } from "@hcworkspace/twine-persist";

export interface PlacesServiceClient {
    getPlaces(input: string): Observable<any>;
}

export interface ISearchType {
    toString(): string;
    getValue(): any;
}

export class SuggestionSelection {
    suggestion: ISearchType;
    sender: string;
}

// String type search for location from Google Places/etc.
export class PlaceSearchType implements ISearchType {
    constructor(name: string) {
        this.name = name;
    }

    toString(): string {
        return this.name;
    }

    getValue() { return this.name; }

    private readonly name: string;
}

// TName must have name and id props
export class NameSearchType<T> implements ISearchType {
    constructor(namedValue: T) {
        this.namedValue = namedValue;
    }

    toString(): string {
        return Object.throwIfUndefined(this.namedValue["name"]);
    }

    getValue() { return this.namedValue; }

    private readonly namedValue: T;
}

export class SearchProvider {
    // Can a user edit suggestions?
    get canEdit() { return false; }

    // Get suggestions given an input and sender ID
    suggest(input: string, id?: string) { return 0; }

    reloadSuggestions() {}

    suggestions = new Array<any>();

    // Event for suggestions suggested, empty or not
    suggested = new EventEmitter<string>();

    protected suggestImpl(input: string, id?: string) {}

    getSelectedValue(selected: SuggestionSelection): string {
        return undefined;
    }
    getEnteredValue(entered: string): string {
        return undefined;
    }
}

// This provider is ASYNC! 
// Google Place Autocomplete API has to called on server side, or you'll get CORS-related error if on client side.
export class PlaceSearchProvider extends SearchProvider {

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
}

// It's sync
// Type can be: T extends {id, name}
export class NameSearchProvider<T> extends SearchProvider {
    get hasItems() { return this.items.length > 0; }

    setItems(value: Array<T>) {
        this.items.clear();
        this.suggestions.clear();

        value.forEach(v => {
            const nst = new NameSearchType(v);
            this.items.push(nst);
            this.suggestions.push(nst);
        });
        this.sortSuggestions();
    }

    addItem(entry: T) {
        this.items.push(new NameSearchType(entry));
    }

    findItem(name: string): NameSearchType<T> {
        const lower = name.toLowerCase();
        return this.items.firstOrDefault(i => i.toString().toLowerCase() === lower);
    }

    // Reload suggestions for showing them all
    reloadSuggestions() {
        this.suggestions.clear();
        this.items.forEach(item => this.suggestions.push(item));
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

        const lowerInput = input.toLowerCase();
        for (let i = 0; i < this.items.length; i++) {
            const lowerName = this.items[i].toString().toLowerCase();
            // TODO: Hilite matching chars
            if (!lowerInput || lowerName.indexOf(lowerInput) > -1) {
                this.suggestions.push(this.items[i]);
            }
        }

        this.sortSuggestions();
    }

    private sortSuggestions() {
        this.suggestions.sort((a, b) => a.toString().localeCompare(b.toString()));
    }

    private items = new Array<NameSearchType<T>>();
}

export class UnitSearchType implements ISearchType {
    constructor(public readonly namedValue: UnitDto, public readonly text: string) {
        this.namedValue = namedValue;
    }

    toString(): string {
        return this.text;
    }

    getValue() { return this.namedValue; }
}

export class UnitSearchProvider extends SearchProvider {
    get hasItems() { return this.items.length > 0; }

    setItems(value: Array<UnitDto>) {
        this.items.clear();
        this.suggestions.clear();

        // Sort units (by unit:() here; may sort here by type/system
        value.sort((a, b)=> a.unit.localeCompare(b.unit));
        value.forEach(v => {
            let nst = new UnitSearchType(v, v.unit);
            this.items.push(nst);
            this.suggestions.push(nst);

            if (v.abbreviations && v.abbreviations.length > 0) {
                const abbrs = v.abbreviations.split(',');
                abbrs.forEach(abbr => {
                    let nst = new UnitSearchType(v, abbr);
                    this.items.push(nst);
                    this.suggestions.push(nst);
                });
            }
        });
        // But don't sort here
    }

    findItem(name: string): UnitSearchType {
        return this.items.firstOrDefault(i => i.toString().includes(name));
    }

    matchItem(name: string): UnitSearchType {
        // It returns the matched item
        return this.items.firstOrDefault(i => i.toString()==name);
    }

    // Reload suggestions for showing them all
    reloadSuggestions() {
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

        for (let i = 0; i < this.items.length; i++) {
            if (!input || this.items[i].toString().indexOf(input) > -1) {
                this.suggestions.push(this.items[i]);
            }
        }
    }

    private items = new Array<UnitSearchType>();
}