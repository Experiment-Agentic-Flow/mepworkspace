import { Component, Input } from "@angular/core";
import { RibbonDropDownCommand } from "./RibbonCommands"

@Component({
    selector: "ribbon-dropdown",
    templateUrl: "./RibbonDropDownComponent.html",
    styleUrls: [
        "./ribbon.css"
    ]
})
export class RibbonDropDownComponent
{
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

    private popupName: string;
}