import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { LibrariesModule } from "./LibrariesModule";
import { CostLibrariesComponent } from "../libraries/cost/CostLibrariesComponent";
import { CostLibraryComponent } from "../libraries/cost/CostLibraryComponent";
import { LibrariesComponent } from "../libraries/LibrariesComponent";
import { CostLibraryCreationComponent } from "../libraries/cost/CostLibraryCreationComponent";
import { CostTypesComponent } from "../libraries/systemleveltable/CostTypesComponent";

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
