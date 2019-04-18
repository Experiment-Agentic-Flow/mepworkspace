import { Component, Input } from "@angular/core";
import { RibbonDropDownCommand } from "./RibbonCommands"

@Component({
    selector: "ribbon-dropdown",
    templateUrl: "./RibbonDropDownComponent.html",
    styleUrls: [
        "../../../../common/styles/menu.css"
    ]
})
export class RibbonDropDownComponent
{
    @Input() command: RibbonDropDownCommand;

    onClick() {
        const popup = $(`#${this.command.name}-popup`);
        if (popup.css("display") === "none") {
            popup.show();

            // Left align popup w/ me
            const me = $(`#${this.command.name}`);
            const pos = me.position();
            // TODO: Align right if inside More
            const delta = 0;//+ me.innerWidth() - popup.innerWidth();
            popup.css("left", pos.left + delta);
            popup.css("top", pos.top + Object.defaultIfUndefined<number>(me.innerHeight(), 0));
        } else {
            popup.hide();
        }
    }

    onClickItem(item: any) {
        this.command.selectedItem = item;
        // TODO: Command executer
    }

    // TODO: Close popup for esc/clickOut/etc.
}