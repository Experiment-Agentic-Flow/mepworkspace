import { Injectable, EventEmitter } from '@angular/core'

@Injectable({ providedIn: "root" })
export class BannerService {
    // One caller at the moment
    caller: string;
    // Translated
    message: string;
    buttonText: string;
    messageRead = new EventEmitter();

    showMessage(caller: string, message: string, buttonText: string) {
        this.caller = caller;
        this.message = message;
        this.buttonText = buttonText;
    }

    readMessage() {
        this.messageRead.emit();
        this.caller = undefined;
        this.message = undefined;
        this.buttonText = undefined;
    }
}