import { Component, Input, ViewChild } from "@angular/core";

import { MoreComponent } from "./MoreComponent"
import { RibbonMenuCommand } from "./RibbonCommands"

// = Old TWINE's MenuComponent
@Component({
  selector: "ribbonbar",
  templateUrl: "./ribbonbar.component.html",
  styleUrls: ["ribbonbar.component.css"]
})
export class RibbonBarComponent{
  @ViewChild(MoreComponent) moreComponent: MoreComponent;

  // The only 1 item
  @Input() menuItem: RibbonMenuCommand;

  constructor(
  ){
    //this._multiUserManager.onUserJoined$.subscribe(user => this.delayLayout(250));
  }

  ngAfterViewInit() {
    if (this.moreComponent == null)
        throw "Missing MoreComponent named 'moreComponent'";

    this.delayRefresh(500);
}

  onResize() {
    console.log("onResize")
    this.delayLayout(250);
  }

  private updateGroupWidths() {
    if (this.menuItem && this.menuItem.groups) {
        const children = $("#toolbar").find("> div");

        if (children) {
          let total = 0;
          for (let index = 0; index < this.menuItem.groups.length; index++) {
            const width = children[index].offsetWidth;
            this.menuItem.groups[index].width = width;
            total += width;
          }
          console.log("updateGroupWidths", total)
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
    // Hide popup if visible
    this.moreComponent.hide(2);

    // and move groups back for now
    if (this.moreComponent.moreGroups.length > 0)
        this.moreComponent.moveGroups(this.menuItem.groups);

    // Required or: Type 'number' is not assignable to type 'never'.
    const toMove = [] as number[];

    // Check groups to move
    if (this.menuItem.groups && this.menuItem.groups.length > 0) {
        const rightGroup = $("#rightGroup");
        const toolbar = $("#toolbar");

        let curLeft = toolbar.position().left;
        const maxLeft = curLeft + Object.defaultIfUndefined<number>(toolbar.innerWidth(), 0) - Object.defaultIfUndefined<number>(rightGroup.innerWidth(), 0);

        // Find out groups clipped by More
        for (let index = 0; index < this.menuItem.groups.length; index++) {
            const group = this.menuItem.groups[index];
            const width = group.width;
            group.clipped = (width + curLeft > maxLeft) || (curLeft > maxLeft);

            if (group.clipped) {
                toMove.splice(0, 0, index);
                this.moreComponent.moreGroups.push(group);
            }

            curLeft += width;
        };
    }

    if (this.moreComponent.moreGroups.length > 0) {
        this.moreComponent.show();
        // Move groups to More
        toMove.forEach(index => {
            this.menuItem.groups.removeAtIndex(index);
        });
    } else
        this.moreComponent.hide(3);
  }
  
  private _resizeTimer: any;
}