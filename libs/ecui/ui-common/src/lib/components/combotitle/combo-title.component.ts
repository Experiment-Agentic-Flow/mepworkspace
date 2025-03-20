import { Component, Input } from "@angular/core"

export const enum ComboTitleCaps {
    Read = 0,
    Write = 1,
    Search = 2
};

// It's a combo bar w/ search and title/editor
@Component({
  // tslint:disable-next-line: component-selector
    selector: 'combo-title',
    templateUrl: './combo-title.component.html',
    styleUrls: [
        "./combo-title.component.css"
    ],
  standalone: false
})
export class ComboTitleComponent {
    @Input() title: string;
    @Input() caps = ComboTitleCaps.Search;
    @Input() isSearchIconVisible: boolean;
    @Input() isEstimatePage = false;


    // tslint:disable-next-line: no-bitwise
    get canSearch() { return (this.caps & ComboTitleCaps.Search) > 0; }
    // tslint:disable-next-line: no-bitwise
    get canWrite() { return (this.caps & ComboTitleCaps.Write) > 0; }
}
