import { Component, Input, Output, EventEmitter } from "@angular/core"
//import { StringPair } from "./StringPair"

@Component({
    selector: 'twn-breadcrumb',
    templateUrl: './BreadcrumbComponent.html',
    styleUrls: [
        "./BreadcrumbComponent.css"
    ]
})
export class BreadcrumbComponent {
    // Possible paths:
    // Project > Folder1 > Folder2 > ...
    // Project > Estimates
    // Tuples of [text, value]
    @Input() items: [string, string][];
    // allow an optional override name for the root of the breadcrumbs, helps with i18n
    @Input() item0TextOverride: string;
}
