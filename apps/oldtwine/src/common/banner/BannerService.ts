import { Injectable, EventEmitter } from '@angular/core'

// Banner service used by components
@Injectable({ providedIn: "root" })
export class BannerService {
    onShow = new EventEmitter();
    entries: BannerEntry[] = [];

    show(caller: any, action: ((entry: BannerEntry) => void)) {
        this.entries.push(new BannerEntry(caller, action));
        this.onShow.next();
    }
}

export class BannerEntry {
    // True for user clicks banner yes
    notified = false;
    caller: any;
    // Caller supplied action to avoid subscribing EventEmitter
    action: ((entry: BannerEntry) => void);

    constructor(caller: any, action: ((entry: BannerEntry) => void)) {
        this.caller = caller;
        this.action = action;
    }
}
