import { Injectable } from '@angular/core'
import { WindowProvider } from '../../common/utilities/WindowProvider'

/**
 * Provides an implementation of IMessageService that acts
 * as a hub for message distribution between windows.
 */
@Injectable({ providedIn: "root" })
export class MessageService {

    private _doLogging: boolean = false;

    private _messageHandlers: { [type: string]: MessageHandler[] }
    private _targetWindows: Array<Window>;
    private _currentWindow: Window;
    private _hub: Window;
    private _handler: (e:MessageEvent) => void;

    constructor(windowProvider: WindowProvider) {
        this._messageHandlers = {};
        this._targetWindows = new Array<Window>();

        this._currentWindow = windowProvider.window;

        // Figure out what the messaging hub is.
        // If another window opened this one, then that window will be treated as the hub.  
        // If there is no opener, then this window is the hub.
        if (windowProvider.opener != null)
            this._hub = windowProvider.opener;
        else
            this._hub = windowProvider.window;

        // Listen to messages from the hub.
        this._handler = (e: MessageEvent) => this.handleMessage(e);
        this._hub.addEventListener("message", this._handler);
    }

    destroy() {
        this._hub.removeEventListener("message", this._handler);
    }

    addHandler(type: string, handler: MessageHandler) {
        if (this._messageHandlers[type] == null) {
            this._messageHandlers[type] = [];
        }

        this._messageHandlers[type].push(handler);
    }

    sendMessage(message: Message): void {
        // Convert the message to JSON.
        const json = JSON.stringify(message);

        if(this._doLogging)
            console.log("Sending message:" + json);

        // Send the data to the hub for distribution.
        this._hub.postMessage(json, this._currentWindow.location.origin);
    }

    private handleMessage(e: MessageEvent): void {

        if (this._doLogging)
            console.log("Handling message:" + e.data);

        try {
            const message = JSON.parse(e.data) as Message;
            if (message == null)
                return;

            const handlers = this._messageHandlers[message.type];
            if (handlers == null)
                return;

            handlers.forEach(h => h(message));
        }
        catch (error) {
            if (this._doLogging)
                console.log("Error Handling message:" + error);
        }
    }
}

/**
 * Defines the signature that a method handling a message should implement.
 */
export interface MessageHandler {
    (message: Message): void
}

/**
 * Defines the properties that the message should implement.
 */
export interface Message {
    /**
     * The Id of the message.
     *
     * This isn't really used at this point.
     */
    id: string;
    /**
     * The type of the message.
     *
     * This is used to deliver to the appropriate handlers/listeners.
     */
    type: string;
    /**
     * The content of the message.
     *
     * This value is message specific and can be anything that
     * can be converted to JSON.
     */
    content: any;
}