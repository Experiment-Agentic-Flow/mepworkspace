import { HubConnectionBuilder } from "@aspnet/signalr";
var HubConnectionOptions = /** @class */ (function () {
    function HubConnectionOptions(url, windowProvider, logger, logLevel) {
        this.url = url;
        this.windowProvider = windowProvider;
        this.logger = logger;
        this.logLevel = logLevel;
    }
    return HubConnectionOptions;
}());
export { HubConnectionOptions };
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
var HubProxy = /** @class */ (function () {
    function HubProxy(_client, _server, options) {
        var _this = this;
        this._client = _client;
        this._server = _server;
        var builder = new HubConnectionBuilder()
            .withUrl(options.url);
        if (options.logLevel)
            builder.configureLogging(options.logLevel);
        if (options.logger)
            builder.configureLogging(options.logger);
        this._hubConnection = builder.build();
        options.windowProvider.window.addEventListener("beforeunload", function (e) { return _this.onStopping(e); });
        this.configureClient();
        this.configureServer();
    }
    HubProxy.prototype.start = function () {
        // TODO: Handle disconnect and reconnect.
        return this._hubConnection.start()
            .then();
    };
    /**
     * Close the Signalr connection when the host window closes.
     * @param {Event} e - The arguments associated with the event.
     */
    HubProxy.prototype.onStopping = function (e) {
        this._hubConnection.stop();
        console.log("Signalr Stopped");
        return null;
    };
    Object.defineProperty(HubProxy.prototype, "client", {
        get: function () {
            return this._client;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(HubProxy.prototype, "server", {
        get: function () {
            return this._server;
        },
        enumerable: true,
        configurable: true
    });
    /**
     * Configures the client methods for the hub, replacing the defined
     * members with the internal implementation.
     *
     * on - Members with the "on" prefix are configured to allow subscriptions to events from the services.
     * off - Members with the "off" prefix are configured to clear all subscriptions to service events.
     * stream - Members with the "stream" are configured to stream data from the services.
     */
    HubProxy.prototype.configureClient = function () {
        for (var key in this.client) {
            if (key === "constructor") {
                continue;
            }
            else if (key.match("^on*")) {
                this.configureClientOn(key);
            }
            else if (key.match("^off*")) {
                this.configureClientOff(key);
            }
            else if (key.match("^stream*")) {
                this.configureClientStream(key);
            }
            else {
                throw new Error("Expected client method to start with 'on', 'off', or 'stream'");
            }
        }
    };
    /**
     * Configures the specified member to allow subscription to service events.
     * @param {string} key - The member to configure.
     */
    HubProxy.prototype.configureClientOn = function (key) {
        var sKey = key.toString();
        // Capture these values so they are maintained in the function below.
        var hc = this._hubConnection;
        // Create an array to store the callback handlers.
        //const handlers: any[] = [];            
        // Remove the "on" portion of the key to get the event name.
        var eventName = sKey.substring(2);
        this.client[sKey] = function (callback) {
            // Configure the method to register the callback with our handlers list.
            //handlers.push(callback);
            hc.on(eventName, callback);
        };
        // Subscribe to the event to call each registered handler.
        //this._hubConnection.on(eventName, (...args: any[]) => {
        //    handlers.forEach(handler => handler.apply(null, args));
        //});
    };
    /**
     * Configures the specified member to clear all subscripts to a service event.
     * @param {string} key - The member to configure.
     */
    HubProxy.prototype.configureClientOff = function (key) {
        var sKey = key.toString();
        // Capture these values so they are maintained in the function below.
        var hc = this._hubConnection;
        // Remove the "off" portion of the key to get the event name.
        var eventName = sKey.substring(3);
        this.client[sKey] = function (callback) {
            hc.off(eventName, callback);
        };
    };
    /**
     * Configures the specified member to allow streaming data from the services.
     * @param {string} key - The member to configure.
     */
    HubProxy.prototype.configureClientStream = function (key) {
        var sKey = key.toString();
        // Capture these values so they are maintained in the function below.
        var hc = this._hubConnection;
        // Remove the "stream" portion of the key to get the event name.
        var eventName = sKey.substring(5);
        // This will not work as a lambda expression.
        this.client[sKey] = function () {
            // Create an array of all parameters for the method.            
            var parameters = HubProxy.mergeKeyWithArguments(sKey, arguments);
            // Apply calls the method with the array of parameters.
            return hc.stream.apply(hc, parameters);
        };
    };
    /**
     * Configures all members of the server instance to allow
     * calling methods at the services.
     */
    HubProxy.prototype.configureServer = function () {
        var _loop_1 = function (key) {
            if (key === "constructor")
                return "continue";
            // Capture these values so they are maintained in the function below.
            var sKey = key.toString();
            var hc = this_1._hubConnection;
            // This will not work as a lambda
            this_1.server[sKey] = function () {
                // Create an array of all parameters for the method.
                var parameters = HubProxy.mergeKeyWithArguments(sKey, arguments);
                // Apply calls the method with the array of parameters.
                return hc.invoke.apply(hc, parameters);
            };
        };
        var this_1 = this;
        for (var key in this.server) {
            _loop_1(key);
        }
    };
    HubProxy.mergeKeyWithArguments = function (key, args) {
        var merged = [key];
        Array.prototype.push.apply(merged, Array.from(args));
        return merged;
    };
    return HubProxy;
}());
export { HubProxy };
//# sourceMappingURL=HubProxy.js.map