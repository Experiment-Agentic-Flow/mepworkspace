import { Component, OnInit, Input } from "@angular/core"
import { WaitingTextLogic } from '@hcworkspace/ecui/utils-common';

@Component({
  // tslint:disable-next-line: component-selector
    selector: "waiting-text",
    templateUrl: "./waiting-text.component.html",
    styleUrls: [
        "./waiting-text.component.css"
    ],
  standalone: false
})
export class WaitingTextComponent implements OnInit {
    @Input() waitingTextLogic: WaitingTextLogic;
    @Input() id: string;
    @Input() isCssMedium = false;
    @Input() isCssNoBorder = false;
    @Input() isflatBorder = false;
    @Input() isTextAlign = false;
    @Input() backgroundColor: string;

    ngOnInit() {
    }

    get getBackgroundColor() {
        if (this.backgroundColor)
            return this.backgroundColor;
        else
            return 'white';
    }
}
