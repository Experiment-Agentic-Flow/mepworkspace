
import { Injectable } from '@angular/core';
import { WindowProvider } from './WindowProvider';

type ValuesByKey = { [index: string] : string }

/**
 * Provide URL location information.
 */
@Injectable({ providedIn: "root" })
export class LocationProvider {

    public constructor(
        private _windowProvider: WindowProvider) {

    }

    /**
     * Is a DOMString containing the entire URL.
     */
    get href(): string {
        return this._windowProvider.window.location.href;
    }

    /**
     * Is a DOMString containing the protocol scheme of the URL, including the final ':'.
     */
    get protocol(): string {
        return this._windowProvider.window.location.protocol;
    }

    /**
     * Is a DOMString containing the host, that is the hostname, a ':', and the port of the URL.
     */
    get host(): string {
        return this._windowProvider.window.location.host;
    }

    /**
     * Is a DOMString containing the domain of the URL.
     */
    get hostname() {
        return this._windowProvider.window.location.hostname;
    }

    /**
     * Is a DOMString containing the port number of the URL.
     */
    get port(): string {
        return this._windowProvider.window.location.port;
    }

    /**
     * Is a DOMString containing an initial '/' followed by the path of the URL.
     */
    get pathname(): string {
        return this._windowProvider.window.location.pathname;
    }
    
    /**
     * Is a DOMString containing a '?' followed by the parameters or "querystring" of the URL.
     * Modern browsers provide URLSearchParams and URL.searchParams to make it easy to parse out the parameters from the querystring.
     */
    get search() {
        return this._windowProvider.window.location.search;
    }

    /**
     * Gets the query parameters as a dictionary.
     */
    get queryParams(): ValuesByKey {
        const valuesByKey: ValuesByKey = {}
        this._windowProvider.window.location.search.substr(1).split("&").forEach(pair => {
            if (pair === "")
                return;

            const parts = pair.split("=");
            valuesByKey[parts[0]] = parts[1] && decodeURIComponent(parts[1].replace(/\+/g, " "));
        });

        return valuesByKey;
    }

    /**
     * Is a DOMString containing a '#' followed by the fragment identifier of the URL.
     */
    get hash() {
        return this._windowProvider.window.location.hash;
    }

    /**
     * Is a DOMString containing the canonical form of the origin of the specific location.
     */
    get origin(): string {
        return this._windowProvider.window.location.origin;
    }
}