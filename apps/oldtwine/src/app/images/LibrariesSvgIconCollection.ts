import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class LibrariesSvgIconCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return LibrariesSvgIconCollection.registeredFlag
            || (LibrariesSvgIconCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "libraries";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (LibrariesSvgIconCollection.isRegistered)
            return;

        registry.addSvgIconLiteralInNamespace(LibrariesSvgIconCollection.namespace,
            "costlibrarycheckmark",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./libraries-cost-library-checkmark.svg")));
        registry.addSvgIconLiteralInNamespace(LibrariesSvgIconCollection.namespace,
            "costlibraryvisibilityoff",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./libraries-cost-library-visibility-off.svg")));
    }
}
