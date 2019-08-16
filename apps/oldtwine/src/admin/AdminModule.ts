import { NgModule, Inject} from "@angular/core";
import { DomSanitizer } from '@angular/platform-browser'
import { CommonModule, Location, APP_BASE_HREF } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from "@angular/common/http";
import { RouterModule, Routes } from "@angular/router";
import { MatIconModule, MatIconRegistry } from "@angular/material/icon";

import { CommonComponentsModule } from "../common/components/CommonComponentsModule";

import { AdminComponent } from "./AdminComponent";
// Roles & Permissions
import { RolesComponent } from "./RolesComponent";
import { RoleRowComponent } from "./RoleRowComponent";
import { RoleDescComponent } from "./RoleDescComponent";
// Others
import { UsersComponent } from "./UsersComponent";
import { AdminCompanyComponent } from "./AdminCompanyComponent";
import { DivisionRowComponent } from "./DivisionRowComponent";
//Dashboard
import { AdminDashboardComponent} from "./AdminDashboardComponent";
// Common
import { AdminTitleComponent } from "./AdminTitleComponent";
import { NgxLoadingModule } from "ngx-loading";
import { AdminLocComponent } from "./AdminLocComponent"

// Icons
import { RoleSvgIconCollection } from "./images/RoleSvgIconCollection";
import { CommonSvgIconCollection } from "../app/images/CommonSvgIconCollection";
import { NavigationSvgIconCollection } from "../app/images/NavigationSvgIconCollection";
import { WizardSvgIconCollection } from "../app/images/WizardSvgIconCollection";
import { EstimatingSvgCollection } from "../app/estimating/images/EstimatingSvgCollection";
import { UserFilterPipe } from "./UserFilterPipe";
import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

export const adminRoutes: Routes = [
    {
        path: "", component: AdminComponent,
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },
            { path: "dashboard", component: AdminDashboardComponent },
            { path: "roles", component: RolesComponent },
            { path: "users", component: UsersComponent },
            { path: "companysettings", component: AdminCompanyComponent },
            { path: "**", redirectTo: "" }
        ]
    },
    { path: "**", redirectTo: "" }
];

@NgModule({
    imports: [
        CommonModule,
        HttpModule,
        HttpClientModule,
        FormsModule,
        RouterModule,
        MatIconModule,
        NgxLoadingModule,
        CommonComponentsModule,
        TwineCommonModule
    ],
    declarations: [
        AdminComponent,
        AdminTitleComponent,
        AdminLocComponent,
        RolesComponent,
        RoleRowComponent,
        RoleDescComponent,
        UsersComponent,
        AdminCompanyComponent,
        AdminDashboardComponent,
        DivisionRowComponent,
        UserFilterPipe
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [],
    bootstrap: [ AdminComponent ]
})
export class AdminModule {
    constructor(
        sanitizer: DomSanitizer,
        iconRegistry: MatIconRegistry,
        location: Location) {

        console.log(`TWINE Admin Module loaded.`);
        console.log(`Root Url= ${location.prepareExternalUrl("")}`);
        console.log(`lang=${window.navigator.language}`);

        RoleSvgIconCollection.register(iconRegistry, sanitizer);
        CommonSvgIconCollection.register(iconRegistry, sanitizer);
        NavigationSvgIconCollection.register(iconRegistry, sanitizer);
        WizardSvgIconCollection.register(iconRegistry, sanitizer);
        EstimatingSvgCollection.register(iconRegistry, sanitizer);
    }
}
