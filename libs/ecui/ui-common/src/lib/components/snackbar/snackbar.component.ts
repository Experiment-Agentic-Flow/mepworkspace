import { Component, Input, OnInit } from "@angular/core"
import { Router, NavigationStart } from "@angular/router"
import { filter } from "rxjs/operators"
import { SnackbarService } from "./snackbar.service"
import { SnackbarEntryActionType } from "./snackbar-entry"
import { NgIf } from "@angular/common";
import { TranslocoPipe } from "@jsverse/transloco";

// See this for MD Snackbar: https://material.io/design/components/snackbars.html#spec
// It shows generic messages for non-destructive events (like adding a role which can be undow with delete), and specific ones otherwise and with undo.
@Component({
    selector: "snackbar",
    templateUrl: "./snackbar.component.html",
    styleUrls: [
        "./snackbar.component.css"
    ],
    imports: [NgIf, TranslocoPipe]
})
export class SnackbarComponent implements OnInit {
    // Mainly for auto test
    @Input() id = "snackbar";
    private spreadsheetDisplayed = false;
    private timerId: number;

    constructor(readonly service: SnackbarService, private router: Router) {
        this.service.onShow.subscribe(() => {
            // An entry was just added, restart timer
            this.clearTimer();
            this.startTimer();
        });

        router.events
            .pipe(filter(event => event instanceof NavigationStart))
            .subscribe((event: NavigationStart) => {
                if (event.url.startsWith("/estimates/") || event.url.startsWith("/labor/ratetables/")) {
                    this.spreadsheetDisplayed = true;
                } else {
                    this.spreadsheetDisplayed = false;
                }
                
                // Hide when router switches, and clear entry in a central way
                // TODO: Delayed calls like those from banner
                if (this.service.entry && event.url.indexOf(this.service.entry.caller) === -1) {
                    this.clearTimer();
                    this.service.clearEntry();
                }
            });
    }

    ngOnInit() {
        //The navigation event is not triggered when the page is refreshed
        const currentUrl = window.location.href;
        this.spreadsheetDisplayed = currentUrl.includes('/estimates/') || currentUrl.includes('/labor/ratetables/');
    }

    // User clicks UNDO, RETRY, etc
    invokeAction() {
        this.clearTimer();
        this.service.invokeAction();
    };

    get actionTypeIsUndo(): boolean {
        let isUndo = false
        if (this.service.entry !== undefined && this.service.entry.action !== undefined)
            isUndo = this.service.entry.actionType === SnackbarEntryActionType.Undo;

        return isUndo;
    }
    get actionTypeIsRetry(): boolean {
        let isRetry = false;

        if (this.service.entry !== undefined && this.service.entry.action !== undefined)
            isRetry = this.service.entry.actionType === SnackbarEntryActionType.Retry;

        return isRetry;
    }

    private startTimer() {
        this.timerId = window.setTimeout(() => this.onTimer(), SnackbarService.intervalMs);
    }

    private onTimer() {
        this.timerId = undefined;
        this.service.clearEntry();
    }

    private clearTimer() {
        // Stop timer if ticking
        if (this.timerId)
            window.clearTimeout(this.timerId);
        this.timerId = undefined;
    }

    get heightFromBottom(): string {
        //Use % in order to be responsive on any screen size
        return this.spreadsheetDisplayed ? "14%" : "3.7%";
    }
}