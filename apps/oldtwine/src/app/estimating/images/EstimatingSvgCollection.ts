import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class EstimatingSvgCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return EstimatingSvgCollection.registeredFlag
            || (EstimatingSvgCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "estimating";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (EstimatingSvgCollection.isRegistered)
            return;

        registry.addSvgIconLiteralInNamespace(EstimatingSvgCollection.namespace,
            "icon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./estimating-estimate.svg")));
    }
}
