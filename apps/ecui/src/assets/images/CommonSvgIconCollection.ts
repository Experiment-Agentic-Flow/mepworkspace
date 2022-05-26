import { DomSanitizer } from "@angular/platform-browser";
import { MatIconRegistry } from "@angular/material/icon";

export class CommonSvgIconCollection {

    private static registeredFlag: boolean = false;
    private static get isRegistered(): boolean {
        return CommonSvgIconCollection.registeredFlag
            || (CommonSvgIconCollection.registeredFlag = true, false);
    }

    static get namespace(): string {
        return "common";
    }

    static register(registry: MatIconRegistry, sanitizer: DomSanitizer): void {

        if (CommonSvgIconCollection.isRegistered)
            return;

        // TODO: Uncomment once images are copied; use font sheet if applicable
        /*registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "cancel",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-cancel.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "notifications",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-notifications.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "trimblelogo",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-trimble-logo.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filter",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-filter-default.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filterselected",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-filter-selected.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "list",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-list-view.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "tile",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-tile-view.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "estimatetmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-estimate-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "drawingtmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-drawing-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "modeltmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-model-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "reporttmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-report-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "sortasc",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-table-sort-ascending.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "sortdes",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-table-sort-descending.svg")));*/
      /*  registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "moreicon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-more-icon.svg")));
        /*registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "breadcrumb",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-bread-crumb.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "foldertmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-folder-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filetmp",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-file-tmp-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "projectsicon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-project-icon.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "sortdefaultarrow",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-sort-arrow.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "membericon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-member-icon.svg")));*/
       /* registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filtericon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-filter-icon.svg")));
        /*registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filterblue",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-filter-blue.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "filterhover",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-filter-hover.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "dashboard",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-dashboard.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "companysettings",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-company-settings.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "roles",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-libraries.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "users",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-users.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "costlibrary",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-cost-library.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "estimateattributes",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-est-attributes.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "companysettingsnew",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-company-settingsnew.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "adminmail",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./admin-mail.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "roles&permissions",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./nav-admin-defined-role.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "launchbrowser",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-launch-browser.svg")));*/
       /* registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "expand",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-expand.svg")));
       registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "collapse",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-collapse.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "gridon",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./grid-on.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "addcircle",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./add-circle-outline.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "pushpin",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./push_pin-24px.svg")));
        /*registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "unfoldless",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./unfold-less.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "unfoldmore",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./unfold-more.svg")));*/
       /* registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "chipremove",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./chip-remove.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "chipdown",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./chip-down-arrow.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "emptystateitem",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-empty-state-item.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "costtypes",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-cost-types.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "wbstab",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-wbs-tab.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "eststep10f2complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./est-wizard-steps-1-complete.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "eststep20f2complete",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./est-wizard-steps-2-complete.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "emptystatedetailspanel",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./empty-details-panel.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "emptystatevariableandmember",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./empty-variable-member.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
           "emptystatewbs",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./empty-wbs.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "takeoffcalculator",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./takeoff-calculator.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "grouping",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./grouping.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "reprice",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./reprice.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "alternate",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./alternate.svg"))); 
        /*registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "equipment",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-equipment.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "hierarchy",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-hierarchy.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "labor",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-labor.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "materials",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-materials.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "other",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-other.svg")));
        registry.addSvgIconLiteralInNamespace(CommonSvgIconCollection.namespace,
            "subcontractor",
            sanitizer.bypassSecurityTrustHtml(require("!svg-inline-loader?classPrefix&idPrefix!./common-subcontractor.svg")));*/
    }
}
