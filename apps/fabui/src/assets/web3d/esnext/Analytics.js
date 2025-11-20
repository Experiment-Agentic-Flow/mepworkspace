export class Analytics {
    settingsDispatcher;
    keywords = [];
    constructor(settingsDispatcher) {
        this.settingsDispatcher = settingsDispatcher;
        this.init();
        window.addEventListener("error", this.onError);
    }
    onError = (event) => {
        if (!event.error)
            return;
        const keyword = this.containsViewerKeyword(event.error.stack);
        if (keyword)
            this.logError(event.error.stack + ` (keyword: ${keyword})`);
    };
    containsViewerKeyword(errorStack) {
        if (!errorStack)
            return undefined;
        for (const k of this.keywords)
            if (errorStack.includes(k))
                return k;
    }
    addViewerErrorStackKeyword(keyword) {
        this.keywords.push(keyword);
    }
    get enabled() {
        return this.settingsDispatcher && !!this.settingsDispatcher.settings.analyticsEnabled &&
            !navigator.userAgent.includes("HeadlessChrome"); // tests are running in headless chrome
    }
    init() {
        // @ts-ignore
        if (!this.enabled || window.dataLayerWeb3D)
            return;
        // @ts-ignore
        window.dataLayerWeb3D = window.dataLayerWeb3D || [];
        this.gtag('js', new Date());
        this.gtag('config', 'G-82SPHFZ26X');
        ((w, d, s, l, i) => {
            // @ts-ignore
            w[l] = w[l] || [];
            w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
            const f = d.getElementsByTagName(s)[0];
            const j = d.createElement(s);
            // @ts-ignore
            const dl = l !== 'dataLayer' ? '&l=' + l : '';
            j.async = true;
            j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
            f.parentNode.insertBefore(j, f);
        })(window, document, 'script', 'dataLayerWeb3D', 'G-82SPHFZ26X');
    }
    gtag(cmd, param1, param2) {
        if (!this.enabled)
            return;
        // @ts-ignore
        window.dataLayerWeb3D.push(arguments);
    }
    send(data) {
        this.gtag("event", data.hitType, data);
    }
    logLoadEvent(modelId) {
        this.send({ hitType: "event", eventCategory: "Model", eventAction: "Load", eventLabel: modelId });
    }
    logError(message) {
        this.send({
            hitType: "exception",
            description: message,
        });
    }
    dispose() {
        window.removeEventListener("error", this.onError);
    }
}
//# sourceMappingURL=Analytics.js.map