import { Component, Input } from "@angular/core";

import { RibbonMenuCommand } from "./RibbonCommands"

// = Old TWINE's MenuComponent
@Component({
  selector: "ribbonbar",
  templateUrl: "./ribbonbar.component.html",
  styleUrls: ["ribbonbar.component.css"]
})
export class RibbonBarComponent{
  // The only 1 item
  @Input() menuItem: RibbonMenuCommand;

  constructor(
  ){
    //this._multiUserManager.onUserJoined$.subscribe(user => this.delayLayout(250));
  }

  onResize() {
    this.delayLayout(250);
  }

  private delayLayout(delay: number) {
    // Give it a bit time
    // Resize throttling: http://bencentra.com/code/2015/02/27/optimizing-window-resize.html
    clearTimeout(this._resizeTimer);
    this._resizeTimer = setTimeout(() => this.layoutToolbar(), delay);
  }

  private layoutToolbar() {
    // TODO: Copy from twine-menu
  }
  
  private _resizeTimer: any;
}