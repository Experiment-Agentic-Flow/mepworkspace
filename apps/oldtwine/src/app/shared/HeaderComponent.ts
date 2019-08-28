import { Component, ViewEncapsulation, ViewContainerRef, ViewChild, OnDestroy} from "@angular/core";
import { HeaderMenuService } from "./HeaderMenuService";
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { IconButtonComponent } from "libs/twine-libraries/src/lib/common/buttons/IconButtonComponent";

// Workspace header component
@Component({
    selector: "twine-header",
    templateUrl: "./HeaderComponent.html",
    styleUrls: [
        "./HeaderComponent.css"
    ]
})
export class HeaderComponent {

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
