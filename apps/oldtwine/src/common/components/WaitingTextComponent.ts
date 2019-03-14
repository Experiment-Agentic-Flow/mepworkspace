import { Component, OnInit, Input } from "@angular/core"
import { WaitingTextLogic } from "./WaitingTextLogic"

@Component({
    selector: "waiting-text",
    templateUrl: "./WaitingTextComponent.html",
    styleUrls: [
        "./WaitingTextComponent.css"
    ]
})
export class WaitingTextComponent implements OnInit {
    @Input() waitingTextLogic: WaitingTextLogic;
    @Input() id: string;
    @Input() isCssMedium: boolean = false;
    @Input() isCssNoBorder: boolean = false;
    @Input() isflatBorder: boolean = false;
    @Input() isTextAlign: boolean = false;
    @Input() backgroundColor: string;

    ngOnInit() {
        let breakpoint = 0;
    }

    get getBackgroundColor() {
        if (this.backgroundColor)
            return this.backgroundColor;
        else
            return 'white';
    }
}
