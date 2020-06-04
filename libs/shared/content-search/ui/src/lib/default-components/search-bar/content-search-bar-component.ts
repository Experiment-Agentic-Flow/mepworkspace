import { EventEmitter } from "@angular/core";

export interface ContentSearchBarComponent {
    searchTermChange: EventEmitter<string>;
}