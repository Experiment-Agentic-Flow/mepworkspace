import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class NavigationSvgIconCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return NavigationSvgIconCollection.registeredFlag
            || (NavigationSvgIconCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "navigation";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (NavigationSvgIconCollection.isRegistered)
            return;

        // TODO: Uncomment once images are copied; use font sheet if applicable
        /*registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "activity",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-activity.svg")));
        // TODO: It might be appropriate to move NavigationSvgIconCollection to CommonSvgCollection.
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "close",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-close.svg")));
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "costhistory",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-cost-history.svg")));

        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "dashboard",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-dboard.svg")));

        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "hamburger",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-hamburger.svg")));
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "projects",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-projects.svg")));
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "libraries",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-libraries.svg")));
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "reporting",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-reporting.svg")));*/
            
       /* registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "settings",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-settings.svg")));

        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "projects",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-projects.svg")));

        /*registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "defaultstate",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-default-state.svg")));
        registry.addSvgIconLiteralInNamespace(NavigationSvgIconCollection.namespace,
            "expandedstate",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-expanded-state.svg")));*/
    }
}
