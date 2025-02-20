import { Component, Input, OnInit } from "@angular/core";
import { RibbonDropDownCommand } from "../ribbon-commands";
import * as $ from "jquery";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "ribbon-dropdown",
    templateUrl: "./ribbon-dropdown.component.html",
    styleUrls: [
        "./../ribbon.css"
    ],
  standalone: false
})
export class RibbonDropDownComponent implements OnInit
{
    private popupName: string;

    @Input() command: RibbonDropDownCommand;

    ngOnInit() {
        this.popupName = `#${this.command.name}-popup`;
    }

    onClick() {
        const popup = $(this.popupName);
        if (popup.css("display") === "none") {
            popup.show();

            // Left align popup w/ me
            const me = $(`#${this.command.name}`);
            const pos = me.position();
            // Align right if inside More (icons may be in 2 lines)
            const delta = this.command.inMore? me.innerWidth() - popup.innerWidth() : 0;
            popup.css("left", pos.left + delta);
            popup.css("top", pos.top + Object.defaultIfUndefined<number>(me.innerHeight(), 0));
        } else {
            popup.hide();
        }
    }

    onClickItem(item: any) {
        this.command.selectedIndex = this.command.items.indexOf(item);
        // TODO: Command executer
    }

    onFocusOut() {
        $(this.popupName).hide();
    }

}
