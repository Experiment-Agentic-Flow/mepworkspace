import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { LibrariesModule } from "./LibrariesModule";
import { CostLibrariesComponent } from "app/libraries/cost/CostLibrariesComponent";
import { CostLibraryComponent } from "app/libraries/cost/CostLibraryComponent";
import { LibrariesComponent } from "app/libraries/LibrariesComponent";
import { CostLibraryCreationComponent } from "app/libraries/cost/CostLibraryCreationComponent";
import { CostTypesComponent } from "app/libraries/systemleveltable/CostTypesComponent";

@NgModule({
    imports: [
        LibrariesModule,
        RouterModule.forChild([
            { path: "", component: LibrariesComponent },
            { path: "costs/create", component: CostLibraryCreationComponent },
            { path: "cost", component: CostLibrariesComponent },
            { path: "costs/:libraryId", component: CostLibraryComponent },
            { path: "cost/costtypetable", component: CostTypesComponent },
            { path: "**", redirectTo: "" }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class LibrariesRoutingModule {
}
