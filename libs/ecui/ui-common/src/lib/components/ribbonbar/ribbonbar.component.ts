// To share ribbonbar across MEP, we need to promote it as a library, along w/ its supporting lib, ui-commands (UiCommand + services/CommandXXX)
// Contact Daniel Weng for further details.
// TWINE Dev: Comment out this and its supporters if you wanna increase test coverage since it's not currently used anywhere.
import { AfterViewInit, Component, Input, ViewChild } from "@angular/core";
import * as $ from "jquery";

import { RibbonMenuCommand } from "./ribbon-commands"
import { MoreComponent } from "./more/more.Component";

// = Old twine-menu
@Component({
  // tslint:disable-next-line: component-selector
  selector: "ribbonbar",
  templateUrl: "./ribbonbar.component.html",
  styleUrls: ["ribbonbar.component.css"],
  standalone: false
})
export class RibbonBarComponent implements AfterViewInit{
  @ViewChild(MoreComponent, { static: true }) moreComponent: MoreComponent;

  // The only 1 item; use array when menu bar (w/ more items) is needed
  @Input() menuItem: RibbonMenuCommand;
  private _resizeTimer: any;

  ngAfterViewInit() {
    if (this.moreComponent == undefined) {
      // tslint:disable-next-line: no-string-throw
      throw "Missing MoreComponent named 'moreComponent'";
    }

    this.delayRefresh(500);
  }

  onResize() {
    // TODO: Throttle resize events
    this.delayLayout(250);
  }

  private updateGroupWidths() {
    if (this.menuItem && this.menuItem.groups) {
        const children = $("#toolbar").find("> div");

        if (children) {
          for (let index = 0; index < this.menuItem.groups.length; index++) {
            const width = children[index].offsetWidth;
            this.menuItem.groups[index].width = width;
          }
        }
    }
  }

  // delay in ms
  private delayRefresh(delay: number) {
    // Give binding a bit time
    setTimeout(() => {
        this.updateGroupWidths();
        this.layoutToolbar();
    }, delay);
}

  private delayLayout(delay: number) {
    // Give it a bit time
    // Resize throttling: http://bencentra.com/code/2015/02/27/optimizing-window-resize.html
    clearTimeout(this._resizeTimer);
    this._resizeTimer = setTimeout(() => this.layoutToolbar(), delay);
  }

  private layoutToolbar() {
    this.moreComponent.hidePopup();

    // Move groups back for now
    if (this.moreComponent.moreGroups.length > 0)
        this.moreComponent.moveGroups(this.menuItem.groups);

    // Required or: Type 'number' is not assignable to type 'never'.
    const toMove = [] as number[];

    // Check groups to move
    if (this.menuItem && this.menuItem.groups && this.menuItem.groups.length > 0) {
        const rightGroup = $("#rightGroup");
        const toolbar = $("#toolbar");

        let curLeft = toolbar.position()?.left;
        const maxLeft = curLeft + Object.defaultIfUndefined<number>(toolbar.innerWidth(), 0) - Object.defaultIfUndefined<number>(rightGroup.innerWidth(), 0);

        // Find out groups clipped by More
        for (let index = 0; index < this.menuItem.groups.length; index++) {
            const group = this.menuItem.groups[index];
            const width = group.width;
            group.clipped = (width + curLeft > maxLeft) || (curLeft > maxLeft);

            if (group.clipped) {
                toMove.splice(0, 0, index);
                this.moreComponent.addGroup(group);
            }

            curLeft += width;
        };
    }

    //console.log("show More?", this.moreComponent.moreGroups.length > 0)
    if (this.moreComponent.moreGroups.length > 0) {
        // Remove groups from menu
        toMove.forEach(index => {
            this.menuItem.groups.removeAtIndex(index);
        });
    } else
        this.moreComponent.hidePopup();
  }

}
