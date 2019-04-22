import { Component, Input, Output, EventEmitter } from "@angular/core"
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { BannerService, BannerEntry } from "./BannerService"
import { BannerItemServiceClient } from "./BannerItemServiceClient"

@Component({
    selector: "banner",
    templateUrl: "./BannerComponent.html",
    styleUrls: [
        "./BannerComponent.css"
    ]
})
export class BannerComponent {
    @Input() isReceiving = false;

    get hasEntries() {
        return this.bannerService.entries.length > 0;
    }

    constructor(
        private readonly bannerService: BannerService,
        private readonly client: BannerItemServiceClient) {
    }

    click(yes: boolean) {
        let entry = this.bannerService.entries.shift() as BannerEntry;
        entry.action(entry);

        if (yes) {
            console.log("TODO: Send banner item to API");
            // Simulate above w/ some delay
            setTimeout(() => {
                entry.notified = true;
                entry.action(entry);
            }, 8000);
        }

        // TODO: Logic for receiving side
    }
}
