/*
 * This is the module that supports the Estimate -> Spreadsheet page.
 */

import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { MatIconModule, MatIconRegistry } from "@angular/material";

import { FlexGridAddOnsModule } from "../../../common/wijmo/flexgrid/FlexGridAddOnsModule";
//import { ColumnsViewModule } from 'common/components/columnsview/ColumnsViewModule';

import { FormatGridValuePipe } from "./pipes/FormatGridValuePipe";
import { WindowProvider } from "../../../common/utilities/WindowProvider";
import { LocationProvider } from "../../../common/utilities/LocationProvider";
import { WjGridModule } from "wijmo/wijmo.angular2.grid";
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { WjChartModule } from "wijmo/wijmo.angular2.chart";

import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

// This causes problem for npm test
//import { PerfectScrollbarModule, PerfectScrollbarConfigInterface, PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar';

import { EstimateSpreadsheetSharedData } from "./services/EstimateSpreadsheetSharedData";
import { CommandRouter } from "./services/CommandRouter"
import { CommandInfo } from "./services/CommandInfo"
import { ViewState } from "./view/ViewState";
import { MessageService } from "../../../common/messaging/MessageService";

import { SpreadsheetHubProxy, SpreadsheetUserManager } from "./services/SpreadsheetHubProxy";

import { GroupRowItemFormatterDirective } from "./view/GroupRowItemFormatterDirective"

import { ContextPanelModule } from "./ContextPanelModule"

import { PageComponent } from "./components/PageComponent";
import { SpreadsheetComponent } from "./components/SpreadsheetComponent";
import { MenuComponent } from "./components/MenuComponent";
import { ToolGroupComponent } from "./components/ToolGroupComponent";
import { MoreComponent } from "./components/MoreComponent"
import { MultiUserComponent } from "./components/MultiUserComponent"
import { RibbonItemComponent } from "./components/RibbonItemComponent"
import { RibbonButtonComponent } from "./components/RibbonButtonComponent"
import { RibbonDropDownComponent } from "./components/RibbonDropDownComponent"
import { RibbonColorPickerComponent } from "./components/RibbonColorComponent"
import { PanelToolbarComponent } from "./components/PanelToolbarComponent";
import { ViewEditorComponent } from "./components/ViewEditorComponent";
import { StatusBarComponent } from "./components/StatusBarComponent";
import { InsertColumnMenuComponent } from "./components/InsertColumnMenuComponent";
import { EstimateLoader, SimpleEstimateLoader } from "./services/EstimateLoader";
import { UpdateToEstimate } from "./services/UpdateToEstimate";
import { ViewInfoLoader } from "./services/ViewInfoLoader"

import { SpreadsheetColumnsSvgCollection } from "./images/SpreadsheetColumnsSvgCollection";

// Default Perfect Scrollbar config.
/*const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: true
};*/

// Not used at the moment.  Left for reference.
//@Injectable({ providedIn: "root" })
//export class CanActivateSpreadsheet extends CanActivateOrgProjectRoute {

//    constructor(private _router: Router) {
//        super();
//    }

//    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {

//        //console.log("Validating spreadsheet route params");

//        if (super.canActivate(route, state)) {
//            var estimateId = route.paramMap.get("estimateId");
//            if (estimateId && estimateId.isInt())
//                return true;
//        }

//        this._router.navigate(['/pagenotfound']);
//        return false;
//    }
//}

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        WjChartModule,
        WjGridModule,
        WjInputModule,
        ContextPanelModule,
        FlexGridAddOnsModule,
        TwineCommonModule
        //,PerfectScrollbarModule
    ],
    declarations: [
        PageComponent,
        SpreadsheetComponent,
        MenuComponent,
        ToolGroupComponent,
        MultiUserComponent,
        MoreComponent,
        //ToolbarComponent,
        RibbonItemComponent,
        RibbonButtonComponent,
        RibbonDropDownComponent,
        RibbonColorPickerComponent,
        PanelToolbarComponent,
        ViewEditorComponent,
        StatusBarComponent,
        InsertColumnMenuComponent,
        FormatGridValuePipe,
        GroupRowItemFormatterDirective
    ],
    exports: [
        ContextPanelModule,
        PageComponent,
        SpreadsheetComponent,
        MenuComponent,
        ToolGroupComponent,
        //ToolbarComponent,
        PanelToolbarComponent,
        ViewEditorComponent,
        StatusBarComponent,
        InsertColumnMenuComponent,
        FormatGridValuePipe
    ],
    bootstrap: [
    ],
    providers: [
        //{ provide: PERFECT_SCROLLBAR_CONFIG, useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG }
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
        RibbonButtonComponent,
        RibbonDropDownComponent,
        RibbonColorPickerComponent
    ]
})
export class EstimateSpreadsheetModule {

    constructor(
        iconRegistry: MatIconRegistry,
        sanitizer: DomSanitizer) {

        SpreadsheetColumnsSvgCollection.register(iconRegistry, sanitizer);
    }
}
