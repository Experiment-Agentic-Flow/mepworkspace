import { Component, ElementRef, OnInit } from "@angular/core";
import { Router, NavigationEnd } from "@angular/router";
import { filter } from "rxjs/operators";
import { forkJoin } from "rxjs";

import { UserSystems } from "../common/utilities/UserSystems";
import { ProjectServiceClient } from "./estimating/serviceClients/ProjectServiceClient";
import { UserServiceClient } from "../common/serviceClients/UserServiceClient";
import { RoleServiceClient } from "../common/serviceClients/RoleServiceClient";

import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { Globalize } from "wijmo/wijmo";

import "../common/extensions/ArrayExtensions";
import { RoleDto } from "../common/dto/Role";
import { UserDto } from "../common/dto/User";
import { ProjectDto } from "./estimating/dto/Project";
//import 'wijmo/cultures/wijmo.culture.de';

@Component({
    selector: "app-root",
    templateUrl: "./AppComponent.html",
    styleUrls: [
        "./AppComponent.css"
    ]
})
export class AppComponent implements OnInit {
    constructor(
        private readonly locMgr: LocalizationManager,
        // These clients will get and cache data
        private readonly projectClient: ProjectServiceClient,
        roleClient: RoleServiceClient,
        userClient: UserServiceClient,
        router: Router) {

        router.events
            .pipe(filter(event => event instanceof NavigationEnd))
            .subscribe((event: NavigationEnd) => {
                // Simple solution for modal dialog, in which Top Bar and Left Nav are hidden, leaving router-outlet for the app screen.
                // Project creation screens and world viewer in popup need this.
                this.isModal = false;
                AppComponent.modalPaths.forEach(path => {
                    // url may start w/ "/twine/" so use indexOf
                    if (event.url.indexOf(path) !== -1) {
                        this.isModal = true;
                        return;
                    }
                });
            });

        // Preload data ASAP
        //console.log("Getting projects and others...");
        // See these for multiple gets:
        // https://coryrylan.com/blog/subscribing-to-multiple-observables-in-angular-components
        // https://medium.com/@swarnakishore/performing-multiple-http-requests-in-angular-4-5-with-forkjoin-74f3ac166d61
        forkJoin(
            this.projectClient.get(),
            roleClient.get(),
            userClient.get()
        ).subscribe(
            results => {
                const projects = results[0] as ProjectDto[];
                const roles = results[1] as RoleDto[];
                const users = results[2] as UserDto[];

                // Do this after above since it'll emit event
                this.projectClient.setProjectsAndNames(projects as ProjectDto[]);

                // Have to call it in (rare) case of project is in DB but deleted on TC
                this.checkCreatePersonalProject();
            },
            // + error will print [object]
            error => this.projectClient.logError("Error getting projects and others: ", error)
        );
    }

    ngOnInit() {
        if (this.locMgr.getLocaleId().primary != "en")
            this.locMgr.switchWijmoCulture();
    }

    isModal = false;

    // This module's modal paths
    private static modalPaths = ["projects/create", "viewer3d", "estimates/create", "libraries/costs/create","libraries/cost/wbsCreate"];

    // Allow other modules to register theirs
    static registerModalPaths(paths: string[]) {
        paths.forEach(path => {
            if (AppComponent.modalPaths.indexOf(path) === -1)
                AppComponent.modalPaths.push(path);
        });
    }

    private checkCreatePersonalProject() {
        // Check and create user's personal project if none or deleted on TC
        this.projectClient.checkPersonal().subscribe(
            // {project, bool}
            data => {
                // True for newly created one for those w/o
                if (data.item2 == true)
                    this.projectClient.setPersonal(data.item1);

                // DashboardComponent is listening
                this.projectClient.foundPersonal.next(data.item1.id);
            },
            // Users w/o proper EMS/TC setup will have problem
            error => this.projectClient.logError("Error checking personal project", error)
        );
        // No need to complete Connect profile since we're moving away to use EMS and ProfileX
    }
}
