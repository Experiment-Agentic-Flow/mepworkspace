import { Injectable, EventEmitter } from "@angular/core"
import { GermanTranslation } from "./strings.de-DE"

// TODO: Share it w/ other apps? Move it out of common folder which is for common controls?
// Simple class to manage localized TypeScript strings that are hard to (or can't) move to template.
// Haven't found a way to embed/bundle translated .xlf/json file w/ the app, and don't want to download the file from server (like ngx-translation does).
// Hence use class Translation, our own solution (to be replaced if better way is found).
@Injectable({ providedIn: "root" })
export class LocalizationManager
{
    constructor()
    {
        const lang = window ? window.navigator.language : LocalizationManager.supportedCultures[0];
        this.setLanguage(lang);
    }

    setLanguage(lang: string) {
        if (lang == this.language)
            return;

        const index = LocalizationManager.supportedCultures.indexOf(lang);

        if (index != -1) {
            // Supported language
            this.language = lang;
            if (index > 0)
                this.langIndex = index - 1;
        }
        else {
            // Fall back to default language
            this.language = LocalizationManager.supportedCultures[0];
            console.log(`Falling back to ${this.language} from unsupported ${lang}`)
        }
    }

    getLocaleId(): LocaleId {
        return new LocaleId(this.language); // TODO cache this
    }

    // May need bindable string like LocalizedString if allowing language switch
    getString(key: string)
    {
        let trans: TransUnit;
        if (this.language == LocalizationManager.supportedCultures[0]) {
            // For default language, find TransUnit and use its source
            trans = this.translations[0].transUnits.firstOrDefault(tu => tu.id == key);
            return trans != null? trans.source : `String not found for key ${key}`;
        }
        else {
            // For other, use target
            trans = this.translations[this.langIndex].transUnits.firstOrDefault(tu => tu.id == key);
            return trans != null ? trans.target : `${this.language} string not found for key ${key}`;
        }
    }

    switchWijmoCulture() {

        if (!document.head)
            return;

        // See this: https://demos.wijmo.com/5/Angular/WijmoHelp/WijmoHelp/topic/wijmo.Globalize.Class.html
        const scripts = document.getElementsByTagName('script');
        for (let i = 0; i < scripts.length; i++) {
            if (scripts[i].src.indexOf("/cultures/wijmo.culture.") != -1) {
                document.head.removeChild(scripts[i]);

                const script = document.createElement('script');
                script.src = `https://cdn.grapecity.com/wijmo/5.latest/controls/cultures/wijmo.culture.${this.getLocaleId().primary}.min.js`;
                document.head.appendChild(script);
                break;
            }
        }
    }

    static getElementText(id: string, args: object | string[] = []) {
        const elem = document.getElementById(id) as HTMLElement;
        let message = id; // fallback
        if (elem) {
            message = elem.innerText;
            if (args && Array.isArray(args) && args.length) {
                for (let ix = 0; ix < args.length; ++ix) {
                    let arg = args[ix];
                    message = message.replace("[[" + ix + "]]", arg);
                }
            } else if (args && typeof(args) == "object") {
                for (let prop in args) {
                    let arg = args[prop];
                    message = message.replace("[[" + prop + "]]", arg);
                }
            }
        }

        return message;
    }

    private language: string;
    private translations: Translation[] = [GermanTranslation as Translation];
    // Index to above
    private langIndex = 0;

    // Supported cultures; must match w/ server's
    // https://en.wikipedia.org/wiki/Date_and_time_notation_in_the_Netherlands
    private static readonly supportedCultures = ["en-US", "de-DE", "nl"];
}

// Helper class similar to XLIFF 1.2's trans-unit
export class TransUnit {
    id: string;
    source: string;
    target: string;
    description: string;
}

// Simple class to hold string translations for given language.
export class Translation {
    // Target language
    targetLang: string;
    // Translation units
    transUnits: TransUnit[];
}

export class LocaleId {
    public primary: string;
    public script: string;
    public region: string;
    public variant: string;

    constructor(language: string) {
        this.primary = language;
        if (language.indexOf("-") > 0) {
            let parts = language.split("-");

            // TODO: fix this naive implementation
            this.primary = parts[0].toLowerCase();
            this.script = "";
            this.region = "";
            this.variant = "";
            if (parts.length == 2)
                this.region = parts[1].toUpperCase();
            else if (parts.length == 3) {
                this.script = parts[1].toUpperCase();
                if (this.script.length > 1)
                    this.script = this.script.substr(0, 1).toUpperCase() + this.script.substr(1).toLowerCase();
      
                this.region = parts[2].toUpperCase();
            }
        }
    }
}
