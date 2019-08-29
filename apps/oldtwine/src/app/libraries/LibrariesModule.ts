import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { HttpModule } from "@angular/http";
import { MatIconModule } from "@angular/material/icon";
import { WjGridModule } from "wijmo/wijmo.angular2.grid";
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { NgxLoadingModule } from "ngx-loading";

import { CommonComponentsModule } from "../../common/components/CommonComponentsModule";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { EstimatingModule } from "../estimating/EstimatingModule";
import { ScrollDispatchModule } from "@angular/cdk/scrolling";
import { ScrollingModule } from "@angular/cdk-experimental/scrolling";

import { ChipComponent } from "./ChipComponent";
import { ChipWbsBoxComponent } from "../libraries/ChipWbsBoxComponent"
import { CostLibrariesComponent } from "../libraries/cost/CostLibrariesComponent";
import { CostLibraryComponent } from "../libraries/cost/CostLibraryComponent";
import { CostLibraryCreationComponent } from "../libraries/cost/CostLibraryCreationComponent";
import { CostLibraryItemsComponent } from "../libraries/cost/CostLibraryItemsComponent";
import { CostTypesComponent } from "../libraries/systemleveltable/CostTypesComponent";
import { ItemFormCostRowComponent } from "../libraries/cost/ItemFormCostRowComponent";
import { ItemFormItemRowComponent } from "../libraries/cost/ItemFormItemRowComponent";
import { ItemRowContainerComponent } from "../libraries/cost/ItemRowContainerComponent";
import { ItemFormWbsRowComponent } from "../libraries/cost/ItemFormWbsRowComponent";
import { LibrariesComponent } from "../libraries/LibrariesComponent";
import { LibraryButtonsComponent } from "../libraries/LibraryButtonsComponent";
import { SystemLevelTableComponent } from "../libraries/systemleveltable/SystemLevelTableComponent";
import { CostTypeTableRowComponent } from '../libraries/systemleveltable/CostTypeTableRowComponent'
import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";
import { WbsCreateComponent } from "libs/twine-libraries/src/lib/components/costlibraries/wbs-create/wbs-create.component";
import { WbsComponent } from "libs/twine-libraries/src/lib/containers/wbs/wbs.component";

export const librariesRoutes = [
    { path: "", component: LibrariesComponent },
    { path: "costs/create", component: CostLibraryCreationComponent },
    { path: "cost", component: CostLibrariesComponent },
    { path: "costs/:libraryId", component: CostLibraryComponent },
    { path: "cost/costtypetable", component: CostTypesComponent },
    { path: "wbs/create", component: WbsCreateComponent },
    { path: "wbs/:wbsId", component: WbsComponent },
    { path: "**", redirectTo: "" }
];

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        HttpModule,
        MatIconModule,
        WjGridModule,
        WjInputModule,
        CommonComponentsModule,
        TwineCommonModule,
        EstimatingModule,
        RouterModule,
        NgxLoadingModule,
        ScrollingModule,
        ScrollDispatchModule,
        DragDropModule
    ],
    declarations: [
        ChipComponent,
        ChipWbsBoxComponent,
        CostLibrariesComponent,
        CostLibraryComponent,
        CostLibraryCreationComponent,
        CostLibraryItemsComponent,
        CostTypesComponent,
        CostTypesComponent,
        CostTypeTableRowComponent,
        ItemFormCostRowComponent,
        ItemFormItemRowComponent,
        ItemRowContainerComponent,
        ItemFormWbsRowComponent,
        LibrariesComponent,
        LibraryButtonsComponent,
        SystemLevelTableComponent,
    ],
    exports: [
        ChipComponent
    ],
    bootstrap: [
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ]
})
export class LibrariesModule {}
