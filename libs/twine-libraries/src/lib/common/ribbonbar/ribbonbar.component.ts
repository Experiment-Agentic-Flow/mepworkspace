import { Component } from "@angular/core";

// = Old TWINE's MenuComponent
@Component({
  selector: "ribbonbar",
  templateUrl: "./ribbonbar.component.html",
  styleUrls: ["ribbonbar.component.css"]
})
export class RibbonBarComponent{
  onResize() {
    //this.delayLayout(250);
    console.log("onResize")
  }
}