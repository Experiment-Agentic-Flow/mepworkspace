import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class WizardSvgIconCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return WizardSvgIconCollection.registeredFlag
            || (WizardSvgIconCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "wizard";
    }

    // NOTE: I just put all wizard related svgs here for now.  
    // It may be more appropriate to put project creation specific
    // svgs in their own collection.
    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (WizardSvgIconCollection.isRegistered)
            return;

        // TODO: Uncomment once images are copied; use font sheet if applicable
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "cancel",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-cancel.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "clearsearch",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-clear-search.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "email",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-email.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "leftarrow",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-button-left-arrow.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "rightarrow",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-button-right-arrow.svg")));
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "step1of3complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-steps-1of3-complete.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "step2of3complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-steps-2of3-complete.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "step3of3complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-steps-3of3-complete.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "removemember",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-remove-member.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "searchmember",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-search-member.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "chevrondown",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-chevron-down.svg")));
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "formlocation",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-form-location.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "formperson",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-form-person.svg")));
        // 061918 - At WizardSvgIconCollection time, WizardSvgIconCollection is the same as nav-activity.  Should it be?
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "teammember",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-activity.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "switchoff",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-switch-off.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "switchon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-switch-on.svg")));
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "dateadd",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-spinner-plus.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "dateminus",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-spinner-minus.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "projectsize",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-form-business.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "eststep10f2complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./est-wizard-steps-1-complete.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "eststep20f2complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./est-wizard-steps-2-complete.svg")));
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "estimatemembers",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-estimate-person.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "tickmark",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-tick-icon.svg")));
        /*registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "basecurrency",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-estimate-currency.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "projectactivityfeed",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./project-activity-feed.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "dropdownarrow",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-dropdown-arrow.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "membersicon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./wizard-members-icon.svg")));*/
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "radiochecked",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./radio-button-checked.svg")));
        registry.addSvgIconLiteralInNamespace(WizardSvgIconCollection.namespace,
            "radiounchecked",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./radio-button-unchecked.svg")));
    }
}
