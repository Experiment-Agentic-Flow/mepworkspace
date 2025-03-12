import { Component, Input } from "@angular/core"
import { WaitingTextLogic } from '@hcworkspace/ecui/utils-common';

@Component({
    selector: "waiting-text",
    templateUrl: "./waiting-text.component.html",
    styleUrls: [
        "./waiting-text.component.css"
    ],
  standalone: false
})
export class WaitingTextComponent {
    @Input() waitingTextLogic: WaitingTextLogic;
    @Input() id: string;
    @Input() isCssMedium = false;
    @Input() isCssNoBorder = false;
    @Input() isflatBorder = false;
    @Input() isTextAlign = false;
    @Input() backgroundColor: string;

    get getBackgroundColor() {
        if (this.backgroundColor)
            return this.backgroundColor;
        else
            return 'white';
    }
}
