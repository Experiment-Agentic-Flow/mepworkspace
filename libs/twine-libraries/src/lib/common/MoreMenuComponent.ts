// TODO: Revisit since we may use Wijmo menu instead
import { Component } from "@angular/core"
import { Router } from "@angular/router"
import { BsDropdownComponent } from "./BsDropdownComponent"

@Component({
    selector: "more-menu",
    templateUrl: "./BsDropdownComponent.html",
    styleUrls: [
        "./BaseDropdown.css",
        "./MoreMenuComponent.css"
    ]
})
export class MoreMenuComponent extends BsDropdownComponent {
    constructor(router: Router) {
        super(router);
        
        this.icon = "common:moreicon";
        this.buttonClass = "more-button";
    }

    get iconClass() {
        return this.disabled ? "more-icon-disabled" : "more-icon";
    }
}

export enum MoreKeys {
    //NoneAvailable = "none",
    Duplicate = "duplicate",
    Delete = "delete",
    // TODO: Better management when more coming
    Update = "update",
    statusOnline = "Enable Library Sharing",
    statusOffline = "Disable Library Sharing"
}
