export class SettingsDispatcher {
    settings;
    listeners = new Map();
    subscribe(p, listener) {
        let l = this.listeners.get(p);
        if (!l) {
            l = [];
            this.listeners.set(p, l);
        }
        l.push(listener);
    }
    unsubscribe(p, listener) {
        const l = this.listeners.get(p);
        if (!l)
            return;
        const i = l.indexOf(listener);
        if (i !== -1)
            l.splice(i, 1);
    }
    constructor(settings) {
        this.settings = new Proxy(settings, this);
    }
    set(settings, p, value) {
        // @ts-ignore
        settings[p] = value;
        const l = this.listeners.get(p);
        if (l) {
            for (const listener of l)
                listener(value);
        }
        return true;
    }
}
//# sourceMappingURL=SettingsDispatcher.js.map