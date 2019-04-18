import { Component } from "@angular/core";
import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy"
import { SpreadsheetHubUser } from "../services/SpreadsheetHubProxy"

@Component({
    selector: "multi-user",
    templateUrl: "./MultiUserComponent.html",
    styleUrls: [
        "../../../../common/styles/menu.css"
    ]
})
export class MultiUserComponent {
    constructor(private multiUserManager: SpreadsheetUserManager) {
    }

    get users(): Array<SpreadsheetHubUser> {
        return this.multiUserManager.users;
    }
}