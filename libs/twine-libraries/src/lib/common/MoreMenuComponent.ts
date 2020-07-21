// TODO: Revisit since we may use Wijmo menu instead
import { Component } from "@angular/core"
import { Router } from "@angular/router"
import { TranslocoService } from '@ngneat/transloco';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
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
    constructor(router: Router, private translation: TranslocoService) {
        super(router);
        
        this.icon = "common:moreicon";
        this.buttonClass = "more-button";

        // Received when languange changes, data is just the language like en-US
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
            this.gotLanguage();
        });
    
        // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
        this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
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

    private unsubscribe = new Subject<void>();
}

// Must be common to most apps, or define specific ones at component level
export enum MoreKeys {
    Duplicate = "duplicate",
    Delete = "delete"
}
