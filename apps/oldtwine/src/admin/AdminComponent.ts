import { Component, OnInit, Inject } from "@angular/core";
import { Router } from "@angular/router"

import { Location } from "@angular/common";
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { UserSystems } from "../common/utilities/UserSystems";
import { RolesComponent } from "./RolesComponent";
import { UsersComponent } from "./UsersComponent";
import { AdminCompanyComponent } from "./AdminCompanyComponent";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../legacyTwineConfig";


@Component({
    selector: "admin-portal-root",
    templateUrl: "./AdminComponent.html",
    styleUrls: [
        "./AdminComponent.css"
    ]
})
export class AdminComponent implements OnInit {

    private parentMenuItem: ParentMenuItem[] = [];
    private subMenuItems: SubMenuItem[] = [];

    constructor(
        private readonly _router: Router,
        private readonly _location: Location,
        private readonly locMgr: LocalizationManager,
        private readonly _userSystems: UserSystems,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig) {
    }

    get avatar() {
        return `url(${this._legacyTwineConfig.legacyTwineURI}/tpaas/userprofile/me/avatar)`;
    }

    get firstLetter(): string {
        return this._userSystems.firstLetter;
    }

    get userName(): string {
        return this._userSystems.email;
    }

    ngOnInit() {
        if (this.locMgr.getLocaleId().primary != "en")
            this.locMgr.switchWijmoCulture();

        var adminSubItems: SubMenuItem[] = [];
        adminSubItems.push({
            name: LocalizationManager.getElementText("Generic_Dashboard"),
            icon: "common:dashboard",
            action: "dashboard"
        });

        this.parentMenuItem.push({ name: LocalizationManager.getElementText("ParentComponent_Admin_Account"), subItems: adminSubItems });

        var companySubmenuItems: SubMenuItem[] = [];
        companySubmenuItems.push({
            name: LocalizationManager.getElementText("Generic_Company_Settings"),
            icon: "common:companysettings",
            action: AdminCompanyComponent.constRouter
        });

        companySubmenuItems.push({
            name: LocalizationManager.getElementText("Generic_Roles_Permissions"),
            icon: "common:roles&permissions",
            action: RolesComponent.constRouter
        });

        companySubmenuItems.push({
            name: LocalizationManager.getElementText("Generic_Users"),
            icon: "common:users",
            action: UsersComponent.constRouter
        });

        companySubmenuItems.push({
            name: LocalizationManager.getElementText("Generic_Estimate_Attributes"),
            icon: "common:estimateattributes",
            action: "estimateattributes"
        });
        this.parentMenuItem.push({ name: LocalizationManager.getElementText("ParentComponent_Company"), subItems: companySubmenuItems });
    }

    get menuItems(): ParentMenuItem[] {
        return this.parentMenuItem;
    }

    getIsMenuItemSelected(key) {
        // Check end of url: https://staging.stimating.com/twine/admin/roles
        return this._router.routerState.snapshot.url.endsWith(key);
    }

    showRole() {
        this._router.navigate(["/roles"]);
    }

    //This method is to navigate admin to users page
    showUser() {
        this._router.navigate(["/users"]);
    }
}

export class SubMenuItem {
    name: string;
    icon: string;
    action: string;
}

export class ParentMenuItem {
    name: string;
    subItems: SubMenuItem[];
}

