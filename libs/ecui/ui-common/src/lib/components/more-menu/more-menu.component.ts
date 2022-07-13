// TODO: Revisit since we may use Wijmo menu instead
import { Component, OnDestroy } from "@angular/core"
import { Router } from "@angular/router"
import { TranslocoService } from '@ngneat/transloco';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { BsDropdownComponent } from "../bs-dropdown/bs-dropdown.component";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "more-menu",
    templateUrl: "./../bs-dropdown/bs-dropdown.component.html",
    styleUrls: [
        "./../bs-dropdown/base-dropdown/base-dropdown.css",
        "./more-menu.component.css"
    ]
})
export class MoreMenuComponent extends BsDropdownComponent implements OnDestroy {
    private unsubscribe = new Subject<void>();

    constructor(router: Router, private translation: TranslocoService) {
        super(router);

        this.fontIcon = true;
        this.icon = "more_vert";
        this.buttonClass = "more-button";

        // Received when languange changes, data is just the language like en-US
        // tslint:disable-next-line: deprecation
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
            this.gotLanguage();
        });

        // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
        this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
            // tslint:disable-next-line: deprecation
            .subscribe(() => {
            this.gotLanguage();
            });
    }

    get iconClass() {
        return this.disabled ? "more-icon-disabled" : "more-icon";
    }

    ngOnDestroy() {
        this.unsubscribe.next();
        this.unsubscribe.complete();
    }

    private gotLanguage() {
        this.toolTipTextForButton = this.translation.translate('moreButtonTooltip');
    }

}

// Must be common to most apps, or define specific ones at component level
export enum MoreKeys {
    Duplicate = "duplicate",
    Delete = "delete",
    Edit = "edit",
    TurnOn = "turnon",
    TurnOff = "turnoff"
}

