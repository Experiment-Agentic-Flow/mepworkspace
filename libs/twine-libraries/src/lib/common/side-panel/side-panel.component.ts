import { Component, ElementRef, ViewChild, Renderer2, Input, HostBinding } from "@angular/core";
import { Key } from "wijmo/wijmo";


export const sidePanelConsts = {
    key: 'sidepanel'
  };

@Component({
    selector: "side-panel",
    templateUrl: "./side-panel.component.html",
    styleUrls: ["./side-panel.component.css"],
    // TODO: Provide missing onKeyUp or remove this
    host: {
        //'(document:keyup)': 'onKeyUp($event)'
      }
})
export class SidePanelComponent {

    public key = sidePanelConsts.key;
    /**
     * The width of the panel.  Defaults to 360px;
     */
    @Input() width: number = 360;    

    /**
     * Whether or not the panel is visible.
     */
    isVisible: boolean = false;     

    /**
     * Makes the panel visible.
     */
    show(): void {
        //console.log("show");
        this.isVisible = true;
    }

    /**
     * Makes the panel not visible (hidden).
     */
    hide(): void {
        //console.log("hide");
        this.isVisible = false;
    }

    onTabKeyClose(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
          this.hide();
        }
      }

}
