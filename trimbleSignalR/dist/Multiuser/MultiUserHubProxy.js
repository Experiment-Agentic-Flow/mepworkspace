var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
import { HubProxy } from "../HubProxy";
// NOTE: Keep in sync with Trimble.Platform.Infrastructure.SignalR.IMultiUserHubClient
var MultiUserHubClient = /** @class */ (function () {
    function MultiUserHubClient() {
    }
    MultiUserHubClient.prototype.onUserJoined = function (callback) { };
    MultiUserHubClient.prototype.onUserLeft = function (callback) { };
    MultiUserHubClient.prototype.onRollCall = function (callback) { };
    return MultiUserHubClient;
}());
export { MultiUserHubClient };
// NOTE: Keep in sync with Trimble.Platform.Infrastructure.SignalR.IMultiUserHubServer
var MultiUserHubServer = /** @class */ (function () {
    function MultiUserHubServer() {
    }
    MultiUserHubServer.prototype.join = function (config) { return undefined; };
    MultiUserHubServer.prototype.leave = function () { };
    MultiUserHubServer.prototype.callRoll = function () { };
    MultiUserHubServer.prototype.answerRollCall = function () { };
    return MultiUserHubServer;
}());
export { MultiUserHubServer };
var MultiUserHubProxy = /** @class */ (function (_super) {
    __extends(MultiUserHubProxy, _super);
    function MultiUserHubProxy(client, server, options) {
        return _super.call(this, client, server, options) || this;
    }
    return MultiUserHubProxy;
}(HubProxy));
export { MultiUserHubProxy };
//# sourceMappingURL=MultiUserHubProxy.js.map