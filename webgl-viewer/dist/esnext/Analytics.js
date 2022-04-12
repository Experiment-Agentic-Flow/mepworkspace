export class Analytics {
    constructor(settingsDispatcher) {
        this.settingsDispatcher = settingsDispatcher;
        this.keywords = [];
        this.init();
        this.command("create", "UA-155752318-1", "auto");
        // dont send pageview from worker
        if (window)
            this.send({ hitType: "pageview" });
        window.addEventListener("error", (event) => {
            if (!event.error)
                return;
            const keyword = this.containsViewerKeyword(event.error.stack);
            if (keyword)
                this.logError(event.error.stack + ` (keyword: ${keyword})`);
        });
    }
    containsViewerKeyword(errorStack) {
        for (const k of this.keywords)
            if (errorStack.includes(k))
                return k;
    }
    addViewerErrorStackKeyword(keyword) {
        this.keywords.push(keyword);
    }
    init() {
        if (this.settingsDispatcher && !this.settingsDispatcher.settings.analyticsEnabled)
            return;
        ((i, s, o, g, r, a, m) => {
            // @ts-ignore
            i['GoogleAnalyticsObject'] = r;
            i[r] = i[r] || function () { (i[r].q = i[r].q || []).push(arguments); }, i[r].l = new Date().getTime();
            a = s.createElement(o), m = s.getElementsByTagName(o)[0];
            a.async = 1;
            a.src = g;
            m.parentNode.insertBefore(a, m);
        })(window, document, 'script', 'https://www.google-analytics.com/analytics.js', 'gawv', undefined, undefined);
    }
    command(cmd, param1, param2) {
        if (this.settingsDispatcher && !this.settingsDispatcher.settings.analyticsEnabled)
            return;
        // @ts-ignore
        gawv(cmd, param1, param2);
    }
    send(data) {
        this.command("send", data);
    }
    logLoadEvent(modelId) {
        this.send({ hitType: "event", eventCategory: "Model", eventAction: "Load", eventLabel: modelId });
    }
    logError(message) {
        this.send({
            hitType: "exception",
            exDescription: message,
        });
        this.send({
            hitType: "event",
            eventCategory: "Error",
            eventAction: "Error",
            eventLabel: message
        });
    }
}
//# sourceMappingURL=Analytics.js.map