import { Component, Input } from "@angular/core"
import { NgClass, NgIf } from "@angular/common";

export const enum ComboTitleCaps {
    Read = 0,
    Write = 1,
    Search = 2
};

// It's a combo bar w/ search and title/editor
@Component({
    selector: 'combo-title',
    templateUrl: './combo-title.component.html',
    styleUrls: [
        "./combo-title.component.css"
    ],
    imports: [NgClass, NgIf]
})
export class ComboTitleComponent {
    @Input() title: string;
    @Input() caps = ComboTitleCaps.Search;
    @Input() isSearchIconVisible: boolean;
    @Input() isEstimatePage = false;


    get canSearch() { return (this.caps & ComboTitleCaps.Search) > 0; }
    get canWrite() { return (this.caps & ComboTitleCaps.Write) > 0; }
}
