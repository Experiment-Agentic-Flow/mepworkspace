import { Component, OnInit, ViewChild } from "@angular/core";
import { HeaderMenuService } from "./header-menu.service";
import { IconButtonComponent } from "../buttons/icon-button/icon-button.component";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LocalizationManager } from "@hcworkspace/ecui/utils-common";

// Workspace header component. Probably Old TWINE stuff, remove if not needed anymore
@Component({
  // tslint:disable-next-line: component-selector
    selector: "twine-header",
    templateUrl: "./header.component.html",
    styleUrls: [
        "./header.component.css"
    ],
  standalone: false
})
export class HeaderComponent implements OnInit {

    menuHeaderInfo: any = {};
    @ViewChild(IconButtonComponent, { static: true }) hamburger: IconButtonComponent;

    constructor(private service: HeaderMenuService) {
        this.menuHeaderInfo = this.service.getInfo();
    }

    ngOnInit() {
        this.hamburger.pressedTitle = LocalizationManager.getElementText("HeaderComponent_PressedTitle");
    }

    //This method is call externally to show the menu icon
    public toggleMenuIcon() {
      this.service.toggleMenuIcon();
    }
}
