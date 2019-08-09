import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

// NOTE: These images were created before Kathy came on board and will
// most likely be replaced at some point.  When that happens, this collection
// may not be needed as many of these might be common icons.
export class SpreadsheetColumnsSvgCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return SpreadsheetColumnsSvgCollection.registeredFlag
            || (SpreadsheetColumnsSvgCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "spreadsheetcolumns";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "hide",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-hide.svg")));
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "insertleft",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-insert-left.svg")));
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "insertright",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-insert-right.svg")));
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "remove",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-remove.svg")));
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "sortascending",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-sort-ascending.svg")));
        registry.addSvgIconInNamespace(SpreadsheetColumnsSvgCollection.namespace,
            "sortdescending",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./spreadsheetcolumns-sort-descending.svg")));
    }
}
