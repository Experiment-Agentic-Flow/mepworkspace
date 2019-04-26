import { Router } from "@angular/router"
import { Component, ViewChild, Injectable, EventEmitter, Inject } from "@angular/core";
import { Location } from "@angular/common";
import { WindowProvider } from "../../common/utilities/WindowProvider";
import { UserSystems } from "../../common/utilities/UserSystems"
import { Key } from "wijmo/wijmo";
import "../../common/extensions/ObjectExtensions";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

// User icon component
@Component({
    selector: "user-icon",
    templateUrl: "./UserComponent.html",
    styleUrls: [
        "./UserComponent.css"
    ]
})
export class UserComponent {

    constructor(
        private readonly _window: WindowProvider,
        private readonly _location: Location,
        private readonly _router: Router,
        private readonly _userSystems: UserSystems,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig) {
    }

    get avatar() {
        return `url(${this._legacyTwineConfig.legacyTwineURI}/tpaas/userprofile/me/avatar)`;
    }

    get displayName(): string {
        return this._userSystems.name;
    }
    get firstLetter(): string {
        return this._userSystems.firstLetter;
    }

    get email(): string {
        return this._userSystems.email;
    }

    get jobTitle(): string {
        return this._userSystems.roleName;
    }

    get companyDivision(): string {
        return this._userSystems.divisionName;
    }

    onKeyUp(event: KeyboardEvent, which: string) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            if (which == "profile") {
                this.showUserProfile();
                // Close dropdown
                $('.show').removeClass('show');
            }
        }
    }

    showUserProfile() {
        this.openTab("tpaas/userprofile/open", "showUserProfile");
    }

    signOut() {
        this.openTab("logout", "signOut", "_self");
    }

    private openTab(url: string, caller: string, target?: string) {
        try {
            this._window.open(this._location.prepareExternalUrl(url), target);
        } catch (ex) {
            // TODO: FIX! Handle exception
            console.log(`Javascript Error (${caller})\r` + ex);
        }
    }
}
