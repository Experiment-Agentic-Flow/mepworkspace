import { Component, Input } from "@angular/core"
import { NgIf } from "@angular/common";

@Component({
  selector: "twineworkspace-empty-state",
  templateUrl: "./empty-state.component.html",
  styleUrls: ["./empty-state.component.css"],
  imports: [NgIf]
})
export class EmptyStateComponent {
    noIcon = EmptyStateData.noIcon;

    @Input() id: string;
    @Input() iconWidth: string = "120px"
    // For different icon (like empty-wbs.svg)
    @Input() icon: string = "common-empty-state-item.svg";
    @Input() isHorizontal: boolean = true;
    @Input() title: string;
    @Input() maxTextWidth: string;
    @Input() innerText: string;
    // Can have style but not class
    @Input() innerHtml: string;
    @Input() backgroundColor: string = "#EEF3F6";
    @Input() titleWidth:string;
}

// optional way to pass state info
export class EmptyStateData {
  static noIcon = "noIcon";
  title: string;
  iconWidth: string = "120px"
  icon: string = "common-empty-state-item.svg";
  innerText: string;
  innerHtml: string;
  isHorizontal: boolean = true;
}