import { Component, Input } from "@angular/core";
import { Tooltip } from "@mescius/wijmo"
import { RibbonButtonCommand, BaseRibbonCommand } from "../ribbon-commands";
//import { WindowProvider } from "../../../../../../apps/oldtwine/src/common/utilities/WindowProvider";

// TODO: Tab support?
@Component({
  // tslint:disable-next-line: component-selector
    selector: "ribbon-button",
    templateUrl: "./ribbon-button.component.html",
    styleUrls: [
        "./../ribbon.css"
    ],
  standalone: false
})
export class RibbonButtonComponent
{
    @Input() command: RibbonButtonCommand;

    // This is a just a basic tooltip, we will likely want to do something better but
    // for now it is helpful for debugging button commands
    // TODO: Remove when done
    private _toolTipTimer: number;
    private _toolTip: Tooltip;

    constructor(
        //private readonly _window: WindowProvider
        ) {
        this._toolTip = new Tooltip();
    }

    private showToolTip(event: MouseEvent, command: BaseRibbonCommand) {
        let tiptext = command.tooltip;
        if (!tiptext)
            tiptext = command.name;

        this._toolTip.show(event.target, tiptext);
    }

    private hideToolTip(command: BaseRibbonCommand) {
        if (this._toolTipTimer)
            clearTimeout(this._toolTipTimer);

        this._toolTipTimer = 0;

        this._toolTip.hide();
    }

    onClick() {
        this.command.execute();
    }

    onMouseOver(event: MouseEvent) {
        //this._toolTipTimer = this._window.setTimeout(() => this.showToolTip(event, this.command), 500);
        this._toolTipTimer = window.setTimeout(() => this.showToolTip(event, this.command), 500);
    }

    onMouseOut(event: MouseEvent) {
        this.hideToolTip(this.command);
    }
}
