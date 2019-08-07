import { Component } from "@angular/core";
import { MatIconRegistry } from "@angular/material/icon";

@Component({
    selector: "app-startup",
    templateUrl: "./AppStartupComponent.html",
    styleUrls: [
    ]
})
export class AppStartupComponent {
    constructor(iconRegistry: MatIconRegistry) {

        iconRegistry.registerFontClassAlias("twine-icon-font", "twine");
    }
}
