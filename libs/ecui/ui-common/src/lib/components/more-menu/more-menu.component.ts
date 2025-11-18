// TODO: Revisit since we may use Wijmo menu instead
import { Component, OnDestroy } from "@angular/core"
import { Router, RouterLink } from "@angular/router"
import { TranslocoService } from '@jsverse/transloco';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { BsDropdownComponent } from "../bs-dropdown/bs-dropdown.component";
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { NgClass, NgIf, NgFor, NgTemplateOutlet } from "@angular/common";

@Component({
    selector: "more-menu",
    templateUrl: "./../bs-dropdown/bs-dropdown.component.html",
    styleUrls: [
        "./../bs-dropdown/base-dropdown/base-dropdown.css",
        "./more-menu.component.css"
    ],
    imports: [NgClass, NgIf, NgFor, RouterLink, NgTemplateOutlet]
})
export class MoreMenuComponent extends BsDropdownComponent implements OnDestroy {
    private unsubscribe = new Subject<void>();
    private translationLanguageChanged: TranslationLanguageChanged;

    constructor(router: Router, private translation: TranslocoService) {
        super(router);

        this.isSvgIcon = false;
        this.icon = "more_vert";
        this.buttonClass = "more-button";
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.gotLanguage());
		this.gotLanguage();
    }

    get iconClass() {
        return this.disabled ? "more-icon-disabled" : "more-icon";
    }

    ngOnDestroy() {
        this.translationLanguageChanged.destroy();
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
    TurnOff = "turnoff",
    MoveUp = "moveup",
    MoveDown = "movedown",
    Up = "up",
    Down = "down",
    Pin = "Pin this view",
    UnPin = "Unpin  this view"
}