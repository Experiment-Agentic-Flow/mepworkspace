// TODO: Revisit since we may use Wijmo menu instead
import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Router } from "@angular/router"
import { BsDropdownComponent } from "libs/twine-libraries/src/lib/common/BsDropdownComponent"

@Component({
    selector: "more-menu",
    templateUrl: "../../../../../libs/twine-libraries/src/lib/common/BsDropdownComponent.html",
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
    Update = "update"
}
