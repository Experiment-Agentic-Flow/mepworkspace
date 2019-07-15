import { Component } from "@angular/core";

import { CommandInfo } from "../services/CommandInfo"
import { CommandRouter } from "../services/CommandRouter"
import { LocalizationManager } from "../localization/LocalizationManager"
import { RibbonMenuCommand, RibbonButtonCommand, RibbonDropDownCommand, MenuGroup, RibbonColorPickerCommand } from "./RibbonCommands"

// = Old TWINE's MenuComponent
@Component({
  selector: "ribbonbar",
  templateUrl: "./ribbonbar.component.html",
  styleUrls: ["ribbonbar.component.css"]
})
export class RibbonBarComponent{

  constructor(
    private readonly _commandRouter: CommandRouter,
    private readonly _commandInfo: CommandInfo
  ){
    //this._multiUserManager.onUserJoined$.subscribe(user => this.delayLayout(250));
  }

  ngOnInit() {
    this.createItems();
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

  // There is always a value selected, so use .mustFind method.
  get selectedItem(): RibbonMenuCommand {
    return this._items.mustFind(i => i.selected);
  }

  // For sample only
  private createItems(){
    const item = new RibbonMenuCommand("menu_Home", this._commandRouter, {
      caption: LocalizationManager.getElementText("MenuComponent_Home"),
      selected: true
    });
    this._items.push(item);

    let group = item.addGroupByName("group0");
        group.items = [
            new RibbonButtonCommand("spreadsheet.DecrementCell", this._commandRouter, { icon: "&#xE166;", iconIsMaterial: true }),
            new RibbonButtonCommand("spreadsheet.IncrementCell", this._commandRouter, { icon: "&#xE15A;", iconIsMaterial: true }),
            new RibbonButtonCommand("spreadsheet.RefreshGrid", this._commandRouter, { icon: "&#xE863;", iconIsMaterial: true })
        ];
  }

  private _items: RibbonMenuCommand[] = [];
  private _resizeTimer: any;
}