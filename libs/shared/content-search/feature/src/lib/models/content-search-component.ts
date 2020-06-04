import { EventEmitter } from "@angular/core";

export interface ContentSearchBarComponent {
    searchTermChange: EventEmitter<string>;
}

export enum ContentComponentKey {
    searchBar = 'searchBar'
}