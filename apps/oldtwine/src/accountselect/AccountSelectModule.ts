import { NgModule} from "@angular/core";
import { CommonModule, Location } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from "@angular/common/http";
import { RouterModule } from "@angular/router";

import { AccountSelectComponent } from "./AccountSelectComponent";

@NgModule({
    imports: [
        CommonModule,
        HttpModule,
        HttpClientModule,
        FormsModule,
        RouterModule.forChild([
            { path: "", component: AccountSelectComponent },
            { path: "**", redirectTo: "" }
        ])
    ],
    declarations: [
        AccountSelectComponent
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ],
    bootstrap: [ AccountSelectComponent ]
})
export class AccountSelectModule {

    constructor(
        location: Location) {

        console.log(`TWINE Account Select Module loaded.`);
        console.log(`Root Url= ${location.prepareExternalUrl("")}`);
        console.log(`lang=${window.navigator.language}`);
    }
}
