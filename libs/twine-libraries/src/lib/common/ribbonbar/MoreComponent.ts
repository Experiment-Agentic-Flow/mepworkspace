import { Component, ViewChild, ElementRef, Renderer2 } from "@angular/core";
import { MenuGroup } from "./RibbonCommands"

@Component({
    selector: "more",
    templateUrl: "./MoreComponent.html",
    styleUrls: [
        "./ribbon.css"
    ]
})
export class MoreComponent {

    // div getters
    @ViewChild("more", { read: ElementRef }) _more: ElementRef;
    @ViewChild("morePopup", { read: ElementRef }) _morePopup: ElementRef;

    moreGroups = new Array<MenuGroup>();
    showMore = false;
    showPopup = false;

    constructor(
        private readonly _renderer: Renderer2) {
    }

    // TODO: There is some HTML property related stuff that should go through Angular's Renderer2
    // https://medium.com/@kmathy/angular-manipulate-properly-the-dom-with-renderer-16a756508cba
    onClick() {
        const popup = this._morePopup.nativeElement;
        if (!this.showPopup) {
            let clippedWidth = 0;
            this.moreGroups.forEach(g => clippedWidth += g.width);

            // Right align popup w/ More
            const jMore = $(this._more.nativeElement);
            const pos = jMore.position();
            const left = pos.left + Object.defaultIfUndefined<number>(jMore.innerWidth(), 0) - clippedWidth;
            this._renderer.setStyle(popup, "left", left);
            this._renderer.setStyle(popup, "top", pos.top + Object.defaultIfUndefined<number>(jMore.innerHeight(), 0));

            this._renderer.setStyle(popup, "visibility", "visible");
        } else {
            this._renderer.setStyle(popup, "visibility", "hidden");
        }
    }

    moveGroups(groups: MenuGroup[]) {
        this.moreGroups.forEach(g => groups.push(g));
        this.moreGroups.clear();
    }

    show() {
        console.log("show")
        this._renderer.setStyle(this._more.nativeElement, "visibility", "visible");
        this.showMore = true;
        this.showPopup = true;
    }

    hide(flag: number) {
        console.log(`hide: flag=${flag}`)
        if ((flag & 2) === 2){
            this._renderer.setStyle(this._morePopup.nativeElement, "visibility", "hidden");
            this.showPopup = false;
        }
            
        if ((flag & 1) === 1){
            this._renderer.setStyle(this._more.nativeElement, "visibility", "hidden");
            this.showMore = false;
        }
    }
}
