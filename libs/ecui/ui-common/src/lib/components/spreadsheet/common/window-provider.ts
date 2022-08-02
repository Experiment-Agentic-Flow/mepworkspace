import { Injectable } from '@angular/core';
import * as $ from 'jquery';

export class WindowWrapper {
    private _verticalScrollBarWidth: number;
    private _horizontalScrollBarHeight: number;

    // NOTE: I didn't want to add all of the window methods up front,
    // so add anything else when you need it.

    constructor(
        private _window?: Window) {
    }

    /**
     * Gets the raw Window interface.
     * @returns { Window } - The window.
     */
    get window(): Window {
        return Object.throwIfUndefined(this._window);
    }

    /**
     * Gets the location.
     */
    get location(): Location {
        return this.window.location;
    }

    /**
     * Gets the window that owns the current window.
     */
    get opener(): Window {
        return this.window.opener;
    }

    /**
     * Opens the provided URL using the specified options.
     * @param url
     * @param target
     * @param features
     * @param replace
     */
    open(url?: string, target?: string, features?: string): WindowWrapper {
        //window.open only accepts 3 parameters, replace option is not available
        return new WindowWrapper(Object.undefinedIfNull(this.window.open(url, target, features)));
    }

    /**
     * Closes the current window.
     */
    close() {
        this.window.close();
    }

    /**
     * Executes the provided callback when a message is recieved.
     * @param callback
     * @param remove
     */
    onMessage(callback: (e: MessageEvent) => void, remove?: boolean) {
        this.addOrRemoveListener("message", callback, remove);
    }

    /**
     * Executes the provided callback when the window is loaded.
     * @param callback
     * @param remove
     */
    onLoad(callback: (e: Event) => void, remove?: boolean) {
        this.addOrRemoveListener("load", callback, remove);
    }

    /**
     * Executes the provided callback before the window is unloaded.
     * @param callback
     * @param remove
     */
    onBeforeUnloaded(callback: (e: Event) => string | null, remove?: boolean) {
        this.addOrRemoveListener("beforeunload", callback, remove);
    }

    /**
     * Executes the provided callback when the window is resized.
     * @param callback
     * @param remove
     */
    onResize(callback: (e: Event) => void, remove?: boolean) {
        this.addOrRemoveListener("resize", callback, remove);
    }

    /**
     * Adds or removes the provided event listener from the provided event.
     * @param event
     * @param callback
     * @param remove {boolean} - TRUE, remove the listener; FALSE (default), add the listener.
     */
    private addOrRemoveListener(event: string, callback: any, remove?: boolean) {
        if (remove) {
            this.window.removeEventListener(event, callback);
        } else {
            this.window.addEventListener(event, callback);
        }
    }

    /**
     * Gets the width of the vertical scroll bar for the current window.
     */
    getBrowserVerticalScrollBarWidth(): number {

        if (this._verticalScrollBarWidth == null)
            this.calculateScrollSize();

        return this._verticalScrollBarWidth;
    }

    /**
     * Gets the height of the horizontal scroll bar for the current window.
     */
    getBrowserHorizonalScrollBarHeight(): number {

        if (this._horizontalScrollBarHeight == null)
            this.calculateScrollSize();

        return this._horizontalScrollBarHeight;
    }

    /**
     * Calculates the vertical scroll bar width and the horizontal scroll bar height.
     */
    private calculateScrollSize(): void {
        const css = {
            "border": "none",
            "height": "200px",
            "margin": "0",
            "padding": "0",
            "width": "200px"
        };

        const inner = $("<div>").css($.extend({}, css));
        const outer = $("<div>").css($.extend({
            "left": "-1000px",
            "overflow": "scroll",
            "position": "absolute",
            "top": "-1000px"
        }, css)).append(inner).appendTo("body")
            .scrollLeft(1000)
            .scrollTop(1000);

        const outerOffset = outer.offset();
        const innerOffset = inner.offset();

        if (outerOffset == null || innerOffset == null)
            return;

        this._verticalScrollBarWidth = (outerOffset.left - innerOffset.left) || 0;
        this._horizontalScrollBarHeight = (outerOffset.top - innerOffset.top) || 0;

        outer.remove();
    }

    setTimeout(handler: (...args: any[]) => void, timeout: number): number {
        return this.window.setTimeout(handler, timeout);
    }
}

/**
 * Provides an instance of WindowWrapper that uses the global window variable.
 */
@Injectable({ providedIn: "root" })
export class WindowProvider extends WindowWrapper {

    constructor() {
        super(undefined);
    }

    /**
     * Gets the raw Window interface.
     * @returns { Window } - The window.
     */
    get window(): Window {
        return window;
    }
}
