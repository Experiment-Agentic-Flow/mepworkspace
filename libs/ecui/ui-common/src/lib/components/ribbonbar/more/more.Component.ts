import { Component } from "@angular/core";
import * as $ from "jquery";
import { MenuGroup, RibbonDropDownCommand } from "../ribbon-commands";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "more",
    templateUrl: "./more.Component.html",
    styleUrls: [
        "./../ribbon.css"
    ],
  standalone: false
})
export class MoreComponent {

    moreGroups: MenuGroup[] = [];

    // TODO: There is some HTML property related stuff that should go through Angular's Renderer2
    // https://medium.com/@kmathy/angular-manipulate-properly-the-dom-with-renderer-16a756508cba
    onClick() {
        const popup = $("#more-popup");
        if (popup.css("display") === "none") {
            popup.show();

            let clippedWidth = 0;
            this.moreGroups.forEach(g => clippedWidth += g.width);

            // Right align popup w/ More
            const me = $("#more");
            const pos = me.position();
            const delta = me.innerWidth() - clippedWidth;
            popup.css("left", pos.left + delta);
            popup.css("top", pos.top + Object.defaultIfUndefined<number>(me.innerHeight(), 0));
        } else {
            popup.hide();
        }
    }

    // Move groups to menu
    moveGroups(groups: MenuGroup[] = []) {
        this.moreGroups.forEach(g => {
            groups.push(g);
            this.markDropDowns(g, false);
        });
        this.moreGroups.clear();
    }

    addGroup(group: MenuGroup) {
        this.moreGroups.push(group);
        this.markDropDowns(group, true);
    }

    hidePopup() {
        const popup = $("#more-popup");
        popup.hide();
    }

    private markDropDowns(group: MenuGroup, mark: boolean){
        if (group.items)
        group.items.forEach(it => {
            const dd = it as RibbonDropDownCommand;
            if (dd && dd.useHorizontalIcons){
                dd.inMore = mark;
            }
        })
    }
}
