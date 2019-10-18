import { Component, ElementRef } from "@angular/core";
import { Router, NavigationEnd } from "@angular/router";
import { Location } from "@angular/common";
import { filter } from "rxjs/operators"
import { HeaderMenuService } from "../../../../../libs/twine-libraries/src/lib/common/HeaderMenuService";
import { Key } from "wijmo/wijmo";
import { ProjectServiceClient } from "../estimating/serviceClients/ProjectServiceClient";
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";

@Component({
    selector: "nav-menu",
    templateUrl: "./NavMenuComponent.html",
    styleUrls: [
        "./NavMenuComponent.css"
    ]
})
export class NavMenuComponent {
    menuHeaderInfo: any = {};
    // TODO: Get real name
    companyName: string;
    showProjects = false;
    readonly maxShowCount = 4;
    showCount = this.maxShowCount;
    busy = false;

    private readonly _menuItems: MenuItem[] = [];

    constructor(
        private _router: Router,
        private _location: Location,
        private _el: ElementRef,
        private _headerService: HeaderMenuService,
        private readonly locMgr: LocalizationManager,
        public client: ProjectServiceClient) {

        this.menuHeaderInfo = this._headerService.getInfo();

        // Set status
        this.busy = this.client.busy;

        if (this.client.hasOwnProperty("projectsLoaded")) {
            this.client.projectsLoaded.subscribe(() => this.busy = false);
        }

        this._router.events
            .pipe(filter(event => event instanceof NavigationEnd))
            .subscribe((event: NavigationEnd) => {
                if (event.url === "/projects")
                    this.showProjects = true;
            });
    }

    ngOnInit() {
        this.companyName = LocalizationManager.getElementText("NavMenuComponent_TrimbleCompany");
        this._menuItems.push({ id: "dashboard", name: LocalizationManager.getElementText("Generic_Dashboard"), icon: "navigation:dashboard", action: "/dashboard" });    // In twine-loc
        this._menuItems.push({ id: "projects", name: LocalizationManager.getElementText("Generic_Projects"), icon: "navigation:projects", action: "/projects" });
        this._menuItems.push({ id: "libraries", name: LocalizationManager.getElementText("Generic_Libraries"), icon: "navigation:libraries", action: "/libraries" });
        this._menuItems.push({ id: "reporting", name: LocalizationManager.getElementText("NavMenuComponent_Reporting"), icon: "navigation:reporting", action: "/reporting" });
        this._menuItems.push({ id: "costhistory", name: LocalizationManager.getElementText("NavMenuComponent_CostHistory"), icon: "navigation:costhistory", action: "/costhistory" });
        this._menuItems.push({ id: "activity", name: LocalizationManager.getElementText("Generic_Activity"), icon: "navigation:activity", action: "/activity" });
        this._menuItems.push({ id: "settings", name: LocalizationManager.getElementText("Generic_Settings"), icon: "navigation:settings", action: "/settings" });
    }

    get menuItems(): MenuItem[] {
        return this._menuItems;
    }

    // See these for animation
    // https://www.w3schools.com/css/tryit.asp?filename=trycss3_animation1
    // https://www.w3schools.com/angular/tryit.asp?filename=try_ng_animation
    get isMenuContentVisible() {
        return this.menuHeaderInfo.isMenuContentVisible;
    }

    closeMenu() {
        this._headerService.closedMenu();
    }

    getIsSelected(item: MenuItem): boolean {
        return this._router.routerState.snapshot.url == item.action;
    }

    getIsProject(key) {
        return this._router.routerState.snapshot.url.split('/')[1] == key;
    }

    menuItemClicked() {
        if (!this.getIsProject('projects')) {
            this.showProjects = false;
        }
    }

    toggleProjectExpansion(state, event) {
        this.showProjects = state;
        if (this.getIsProject('projects')) {
            event.stopPropagation();
            event.preventDefault();
        }
    }

    toggleShowMore() {
        if (this.showCount === this.maxShowCount)
            this.showCount = this.client._projects.length + 1
        else
            this.showCount = this.maxShowCount
    }

    //Tab functionality for close icon
    onTabKeyCloseIcon(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.closeMenu();
        }
    }
}


export class MenuItem {
    id: string;
    name: string;
    icon: string;
    action: string;
}
