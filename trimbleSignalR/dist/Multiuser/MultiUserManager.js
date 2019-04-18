import { UserColorPicker } from './HubUser';
import { ReplaySubject, Subject } from "rxjs";
/**
 * Manages non-local users joining and leaving a multi-user hub.
 * Has events that will notify when users join or leave.  It also
 * handles the roll call system which is used to allow other users
 * to know who is currently active in the hub.
 */
var MultiUserManager = /** @class */ (function () {
    function MultiUserManager(_hubProxy) {
        var _this = this;
        this._hubProxy = _hubProxy;
        this._onSelfJoinedSubject = new ReplaySubject(1);
        this._onSelfJoinedObservable = this._onSelfJoinedSubject.asObservable();
        this._onUserJoinedSubject = new Subject();
        this._onUserJoinedObservable = this._onUserJoinedSubject.asObservable();
        this._onUserLeftSubject = new Subject();
        this._onUserLeftObservable = this._onUserLeftSubject.asObservable();
        this._users = [];
        // Handle the join/leave events of the hub.
        this._hubProxy.client.onUserJoined(function (user) { return _this.setupNewUser(user); });
        this._hubProxy.client.onUserLeft(function (connectionId) { return _this.removeUser(connectionId); });
        // Answer roll call.
        this._hubProxy.client.onRollCall(function () { return _this._hubProxy.server.answerRollCall(); });
    }
    Object.defineProperty(MultiUserManager.prototype, "client", {
        get: function () {
            return this._hubProxy.client;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "server", {
        get: function () {
            return this._hubProxy.server;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "self", {
        get: function () {
            return this._self;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "users", {
        get: function () {
            return this._users;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "onSelfJoined$", {
        /**
         * Occurs when a current user (self) joins.
         */
        get: function () {
            return this._onSelfJoinedObservable;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "onUserJoined$", {
        /**
         * Occurs when a user joins.
         */
        get: function () {
            return this._onUserJoinedObservable;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(MultiUserManager.prototype, "onUserLeft$", {
        /**
         * Occurs when a user leaves.
         */
        get: function () {
            return this._onUserLeftObservable;
        },
        enumerable: true,
        configurable: true
    });
    /**
     * Begins a user session with the user hub assigned to the manager.
     * @param userName
     * @param estimateId
     */
    MultiUserManager.prototype.beginMultiUserSession = function (config) {
        var _this = this;
        // Add as connection listener just incase the connection hasn't started yet.
        this._hubProxy.start()
            .then(function () {
            _this._hubProxy.server.join(config)
                .then(function (user) {
                _this._self = user;
                _this._self.color = UserColorPicker.getSelfColor();
                _this._self.isSelf = true;
                _this._onSelfJoinedSubject.next(_this._self);
                // This message gets passed to all current users and requests
                // that they announce themselves.  This will get us the current
                // user list as the other user clients respond.
                _this._hubProxy.server.callRoll();
            }, function (rejected) {
                console.log(rejected);
            });
        })
            .catch(function (ex) { return console.log(ex); });
    };
    MultiUserManager.prototype.setupNewUser = function (user) {
        // Prevent adding self to the list; need 1st clause since setupNewUser calls before beginMultiUserSession
        if (!this._self || user.connectionId == this._self.connectionId)
            return;
        // If the user is already in the list, ignore.
        if (this.users.find(function (u) { return u.connectionId == user.connectionId; }) != undefined)
            return;
        //console.log(`Adding new user: ${user.name}, ${user.hasProfilePicture}, ${user.userId}`);
        // Assign the next color to this user.
        user.color = UserColorPicker.getNextUserColor();
        // Add the user to our list.
        this.users.push(user);
        // Notify those interested that a user joined.
        this._onUserJoinedSubject.next(user);
    };
    MultiUserManager.prototype.removeUser = function (connectionId) {
        //console.log("Removing user " + connectionId);
        var user = this.findAndRemove(this.users, function (u) { return u.connectionId == connectionId; });
        if (user != undefined)
            this._onUserLeftSubject.next(user);
    };
    MultiUserManager.prototype.findAndRemove = function (users, predicate) {
        for (var i = 0; i < users.length; i++) {
            if (predicate(users[i], i, users)) {
                // Found, so remove and return.
                //console.log("Removed user " + users[i].name);
                return users.splice(i, 1)[0];
            }
        }
        // Not found.
        return undefined;
    };
    return MultiUserManager;
}());
export { MultiUserManager };
//# sourceMappingURL=MultiUserManager.js.map