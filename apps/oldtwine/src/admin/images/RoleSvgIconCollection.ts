import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class RoleSvgIconCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return RoleSvgIconCollection.registeredFlag
            || (RoleSvgIconCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "role";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (RoleSvgIconCollection.isRegistered)
            return;

        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "info",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-info-icon.svg")));

        // Role expand/collapse
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "expand",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-expand-control.svg")));
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "collapse",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-collapse-control.svg")));

        // Role icons
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "user-defined",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-user-defined.svg")));
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "project-owner",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-project-owner.svg")));
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "editor",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-editor.svg")));
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "viewer",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-viewer.svg")));
        registry.addSvgIconLiteralInNamespace(RoleSvgIconCollection.namespace,
            "cost-library",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./role-cost-library.svg")));
    }
}
