
import { HubConnectionOptions, HubUser, MultiUserHubClient, MultiUserHubProxy, MultiUserHubServer, MultiUserManager } from '@trimble/signalr'
import { CellIdentifier } from '../../../common/grid/Cell';
import { Observable, Subject } from "rxjs";


// NOTE: Keep in sync with Trimble.Platform.Infrastructure.SignalR.IGridMultiUserHubClient
export class GridMultiUserHubClient<TUser extends HubUser> extends MultiUserHubClient<TUser>  {
    onSelectionChanged(callback: (connectionId: string, selection: CellIdentifier) => void): void {}
}

// NOTE: Keep in sync with Trimble.Platform.Infrastructure.SignalR.IGridMultiUserHubServer
export class GridMultiUserHubServer<TConfiguration, TUser extends HubUser> extends MultiUserHubServer<TConfiguration, TUser> {
    updateSelection(selection: CellIdentifier): void {}
}

export abstract class GridMultiUserHubProxy<
    TUser extends HubUser,
    TConfiguration,
    TClient extends GridMultiUserHubClient<TUser>,
    TServer extends MultiUserHubServer<TConfiguration, TUser>>
    extends MultiUserHubProxy<TUser, TConfiguration, TClient, TServer> {

    constructor(
        client: TClient,
        server: TServer,
        options: HubConnectionOptions) {
        super(client, server, options)
    }
}

export class UserSelectionChangedArgs<TUser extends HubUser> {

    constructor(
        private _user: TUser,
        private _selection: CellIdentifier) {
    }

    get user(): TUser {
        return this._user;
    }

    get selection(): CellIdentifier {
        return this._selection;
    }
}

export interface GridUserSource<TUser extends HubUser> {

    readonly self: TUser;
    readonly users: Array<TUser>;
    readonly onSelfJoined$: Observable<TUser>;
    readonly onUserJoined$: Observable<TUser>;
    readonly onUserLeft$: Observable<TUser>;
    readonly onUserSelectionChanged$: Observable<UserSelectionChangedArgs<TUser>>;
}

/**
 * A multi-user manager that is specific to handling users of a grid.
 */
export abstract class GridMultiUserManager<
    TUser extends HubUser,
    TConfiguration,
    TClient extends GridMultiUserHubClient<TUser>,
    TServer extends GridMultiUserHubServer<TConfiguration, TUser>,
    THub extends GridMultiUserHubProxy<TUser, TConfiguration, TClient, TServer>>
    extends MultiUserManager<TUser, TConfiguration, TClient, TServer, THub>
    implements GridUserSource<TUser> {

    private _onUserSelectionChangedSubject = new Subject<UserSelectionChangedArgs<TUser>>();
    private _onUserSelectionChangedObservable = this._onUserSelectionChangedSubject.asObservable();

    constructor(hubProxy: THub) {
        super(hubProxy);

        this.client.onSelectionChanged((connectionId: string, selection: CellIdentifier) => {

            const user = this.users.find(user => user.connectionId == connectionId);
            if(user != null)
                this._onUserSelectionChangedSubject.next(new UserSelectionChangedArgs(user, selection));
        });
    }

    updateSelfSelection(selection: CellIdentifier) {
        this.server.updateSelection(selection);
        this._onUserSelectionChangedSubject.next(new UserSelectionChangedArgs(this.self, selection));
    }

    get onUserSelectionChanged$(): Observable<UserSelectionChangedArgs<TUser>> {
        return this._onUserSelectionChangedObservable;
    }
}
