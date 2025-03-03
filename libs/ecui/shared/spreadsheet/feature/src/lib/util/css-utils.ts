export class GetUtils { // TODOSS - to be removed
    private static normalize(str: string): string {
        if (str === undefined)
            return "";

        str = String(str).replace(/\s*([>~+])\s*/g, " $1 ");  //Normalize symbol spacing.
        return str.replace(/(\s+)/g, " ").trim();           //Normalize whitespace
    }

    private static splitAndTrim(str, on) {               //Split, Trim, and remove empty elements
        return str.split(on).map(x => x.trim()).filter(x => x);
    }

    private static containsAny(selText, ors): boolean {
        return selText ? ors.some(x => selText.indexOf(x) >= 0) : false;
    }

    static getCssRulesBySelector(selector, window: Window): Array<CSSStyleRule> {
        const logicalORs = this.splitAndTrim(this.normalize(selector), ",");
        const sheets = Array.from(window.document.styleSheets);
        const ruleArrays = sheets.map((x) => Array.from((x.hasOwnProperty("rules") ? x["rules"] : []) ||
            (x.hasOwnProperty("cssRules") ? x["cssRules"] : []) ||
            []) as Array<CSSStyleRule>);
        const allRules = ruleArrays.reduce((all, x) => all.concat(x), []);
            
        return allRules.filter((x) => this.containsAny(this.normalize(x["selectorText"]), logicalORs));
    }
}
