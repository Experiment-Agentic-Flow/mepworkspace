import { Component } from "@angular/core"
import { Router, NavigationStart } from "@angular/router"
import { filter } from "rxjs/operators"
import { SnackbarService } from "./SnackbarService"
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "../../common/snackbar/SnackbarEntry"

// See this for MD Snackbar: https://material.io/design/components/snackbars.html#spec
// It shows generic messages for non-destructive events (like adding a role which can be undow with delete), and specific ones otherwise and with undo.
@Component({
    selector: "snackbar",
    templateUrl: "./SnackbarComponent.html",
    styleUrls: [
        "./SnackbarComponent.css"
    ]
})
export class SnackbarComponent {
    constructor(readonly service: SnackbarService,
        router: Router) {
        this.service.onShow.subscribe(() => {
            // An entry was just added, restart timer
            this.clearTimer();
            this.startTimer();
        });

        router.events
            .pipe(filter(event => event instanceof NavigationStart))
            .subscribe((event: NavigationStart) => {
                // Hide when router switches, and clear entry in a central way
                // TODO: Delayed calls like those from banner
                if (this.service.entry && event.url.indexOf(this.service.entry.caller) == -1) {
                    this.clearTimer();
                    this.service.clearEntry();
                }
            });
    }

    // User clicks UNDO, RETRY, etc
    invokeAction() {
        this.clearTimer();
        this.service.invokeAction();
    };

    get actionTypeIsUndo(): boolean {
        let isUndo = false
        if (this.service.entry != undefined && this.service.entry.action != undefined)
            isUndo = this.service.entry.actionType == SnackbarEntryActionType.Undo;

        return isUndo;
    }
    get actionTypeIsRetry(): boolean {
        let isRetry = false;

        if (this.service.entry != undefined && this.service.entry.action != undefined)
            isRetry = this.service.entry.actionType == SnackbarEntryActionType.Retry;

        return isRetry;
    }

    private startTimer() {
        this.timer = setTimeout(() => this.onTimer(), this.intervalMs);
    }

    private onTimer() {
        this.timer = undefined;
        this.service.clearEntry();
    }

    private clearTimer() {
        // Stop timer if ticking
        if (this.timer)
            clearTimeout(Object.throwIfUndefined(this.timer));
        this.timer = undefined;
    }

    private timer: NodeJS.Timer | undefined;
    // 4 secs
    private readonly intervalMs = 4000;
}
