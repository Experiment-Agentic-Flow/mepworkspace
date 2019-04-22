import { HubUser } from './HubUser';
import { MultiUserHubProxy, MultiUserHubClient, MultiUserHubServer } from './MultiUserHubProxy';
import { Observable } from "rxjs";
/**
 * Manages non-local users joining and leaving a multi-user hub.
 * Has events that will notify when users join or leave.  It also
 * handles the roll call system which is used to allow other users
 * to know who is currently active in the hub.
 */
export declare abstract class MultiUserManager<TUser extends HubUser, TConfiguration, TClient extends MultiUserHubClient<TUser>, TServer extends MultiUserHubServer<TConfiguration, TUser>, THub extends MultiUserHubProxy<TUser, TConfiguration, TClient, TServer>> {
    private _hubProxy;
    private _onSelfJoinedSubject;
    private _onSelfJoinedObservable;
    private _onUserJoinedSubject;
    private _onUserJoinedObservable;
    private _onUserLeftSubject;
    private _onUserLeftObservable;
    private _self;
    private _users;
    constructor(_hubProxy: THub);
    protected readonly client: TClient;
    protected readonly server: TServer;
    readonly self: TUser;
    readonly users: TUser[];
    /**
     * Occurs when a current user (self) joins.
     */
    readonly onSelfJoined$: Observable<TUser>;
    /**
     * Occurs when a user joins.
     */
    readonly onUserJoined$: Observable<TUser>;
    /**
     * Occurs when a user leaves.
     */
    readonly onUserLeft$: Observable<TUser>;
    /**
     * Begins a user session with the user hub assigned to the manager.
     * @param userName
     * @param estimateId
     */
    beginMultiUserSession(config: TConfiguration): void;
    private setupNewUser;
    private removeUser;
    private findAndRemove;
}
