import { Injectable } from '@angular/core';
import { DomSanitizer } from "@angular/platform-browser";
import { Location } from "@angular/common";
import { Subject } from 'rxjs';

export class MeunHeaderInfo {
    isMenuContentVisible: boolean = true;
}

@Injectable({ providedIn: "root" })
export class HeaderMenuService {
    private menuHeaderState = new Subject<any>();
    public menuHeaderInfo: MeunHeaderInfo;
    constructor(private _location: Location,
        private _domSanitizer: DomSanitizer) {
        this.menuHeaderInfo = {
            isMenuContentVisible: true,
        };
    }

    public getInfo(): MeunHeaderInfo {
        return this.menuHeaderInfo;
    }
  
    public toggleMenuIcon() {
      this.menuHeaderInfo.isMenuContentVisible = !this.menuHeaderInfo.isMenuContentVisible;
    }

    public closedMenu() {
        this.menuHeaderInfo.isMenuContentVisible = false;
    }
}

