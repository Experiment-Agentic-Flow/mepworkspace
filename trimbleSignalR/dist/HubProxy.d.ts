import { ILogger, LogLevel } from "@aspnet/signalr";
export interface IWindowProvider {
    readonly window: Window;
}
export declare class HubConnectionOptions {
    url: string;
    windowProvider: IWindowProvider;
    logger?: ILogger | undefined;
    logLevel?: LogLevel | undefined;
    constructor(url: string, windowProvider: IWindowProvider, logger?: ILogger | undefined, logLevel?: LogLevel | undefined);
}
/**
 * All methods defined on the TC and TS types (client and server interfaces)
 * should simply undefined methods as variables.  When an instance is passed
 * to the HubProxy, the proxy creates the methods. *
 *
 * Methods implemented on TC (the client interface) should always start with:
 *      - "on": Used to subscribe to events.  Should take a single parameter
 *          which is the callback method to execute when an event occurs.
 *      - "off": used to unsubscribe from events.  Should take a single parameter
 *          which is the callback method to unsubscribe.
 *      - "stream": Used to access a stream of data. (TBD)
 *
 *
 * Here is an example client and server definitions:
 *
 * // Client-side handling of server calls.
 * export class ExampleHubClient {
 *      onJoined: (callback: (userName: string) => void) => void;
 * }
 *
 * // These methods are on the server.
 * export class ExmapleHubServer {
 *     join: (userName: string) => Promise;
 *     getUsers: () => Promise<string[]>;
 * }
 */
export declare abstract class HubProxy<TC, TS> {
    private readonly _client;
    private readonly _server;
    private readonly _hubConnection;
    protected constructor(_client: TC, _server: TS, options: HubConnectionOptions);
    start(): Promise<any>;
    /**
     * Close the Signalr connection when the host window closes.
     * @param {Event} e - The arguments associated with the event.
     */
    private onStopping;
    readonly client: TC;
    readonly server: TS;
    /**
     * Configures the client methods for the hub, replacing the defined
     * members with the internal implementation.
     *
     * on - Members with the "on" prefix are configured to allow subscriptions to events from the services.
     * off - Members with the "off" prefix are configured to clear all subscriptions to service events.
     * stream - Members with the "stream" are configured to stream data from the services.
     */
    private configureClient;
    /**
     * Configures the specified member to allow subscription to service events.
     * @param {string} key - The member to configure.
     */
    private configureClientOn;
    /**
     * Configures the specified member to clear all subscripts to a service event.
     * @param {string} key - The member to configure.
     */
    private configureClientOff;
    /**
     * Configures the specified member to allow streaming data from the services.
     * @param {string} key - The member to configure.
     */
    private configureClientStream;
    /**
     * Configures all members of the server instance to allow
     * calling methods at the services.
     */
    private configureServer;
    private static mergeKeyWithArguments;
}
