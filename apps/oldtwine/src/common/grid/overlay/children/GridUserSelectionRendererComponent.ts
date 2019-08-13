import { AfterViewInit, Component, Input, TemplateRef, ContentChild, forwardRef } from '@angular/core'

import { GridColumn, GridRow } from '../GridOverlayUtilities'
import { GridOverlayElement } from '../GridOverlayElement'
import { GridOverlayChildComponent } from '../GridOverlayComponent'
import { HubUser } from '@trimble/signalr'
import { CellIdentifier } from '../../../../common/grid/Cell'
//import { GridUserSource, UserSelectionChangedArgs } from 'common/multiuser/specialized/GridMultiUserManager'
import { CellLocationProvider } from '../location/CellLocationProvider'

/**
 * Just a simple data wrapper to store some user related info for the FlexGridUserSelectionManager.
 */
interface UserData {
    user: HubUser;
    element: GridOverlayElement;
    locationProvider: CellLocationProvider;
}

/**
 * A grid selection manager which handles single cell selection for multiple
 * users and draws the selection outlines to an overlay.
 *
 * This manager handles sending selection changed notifications for the current user
 * to other clients.  It also handles receiving change notifications for other clients
 * and the drawing of those selection outlines to the grid overlay.
 */
@Component({
    selector: "overlay-user-selection",
    template: ``,
    providers: [
        { provide: GridOverlayChildComponent, useExisting: forwardRef(() => GridUserSelectionRendererComponent) }
    ]
})
export class GridUserSelectionRendererComponent extends GridOverlayChildComponent implements AfterViewInit {

    /**
     * The template to use for selection.  A User object will be the data model for the template.
     */
    @ContentChild(TemplateRef, /* TODO: revisit right flag */ {static:false}) _selectionTemplate: TemplateRef<HubUser>;

    @Input("gridUserSource") _gridUserSource: any; //GridUserSource;
    @Input("rowFinder") _rowFinder: (row: GridRow, cell: CellIdentifier) => boolean;
    @Input("columnFinder") _columnFinder: (column: GridColumn, cell: CellIdentifier) => boolean;

    private _connected: boolean;
    private _estimateId: string;

    private _userDataByUserConnectionId = new Map<string, UserData>();

    private _self: HubUser;
    private _selfElement: GridOverlayElement;

    ngAfterViewInit() {
        if (this._selectionTemplate == null)
            throw new Error(`${this.constructor.name} requires a child template element defining what selelection looks like.`);

        if (this._gridUserSource == null)
            throw new Error(`${this.constructor.name} property "gridUserSource" must be bound to an instance of GridUserSource.`);

        if (this._rowFinder == null)
            throw new Error(`${this.constructor.name} property "rowFinder" must be bound to a function for finding a row with provided Cell data.`);

        if (this._columnFinder == null)
            throw new Error(`${this.constructor.name} property "columnFinder" must be bound to a function for finding a column with provided Cell data.`);

        this._gridUserSource.onSelfJoined$.subscribe(self => this.addUser(self));
        this._gridUserSource.onUserJoined$.subscribe(user => this.addUser(user));
        this._gridUserSource.onUserLeft$.subscribe(user => this.removeUser(user));
        this._gridUserSource.onUserSelectionChanged$.subscribe(args => this.selectionChanged(args));
    }

    private selectionChanged(args: any /*UserSelectionChangedArgs*/) {
        if (args.user) {
            const userData = this._userDataByUserConnectionId.get(args.user.connectionId);
            if (userData == null)
                return;

            userData.locationProvider.cell = args.selection;
            userData.element.update();
        }
    }

    /**
     * Add a user to the selection manager.
     * @param user {User} - The user to add.
     */
    private addUser(user: HubUser): void {

        const userData = {
            user: user,
            // Create the element that identifies the specified user's selection.
            element: this.overlay.addTemplate(this._selectionTemplate, user),
            // Create a location provider that users the finder methods and the selected Cell data.
            locationProvider: new CellLocationProvider(this._rowFinder, this._columnFinder)
        };
        userData.element.setLocation(userData.locationProvider);
        if (user.isSelf) {
            // Self should always be above everyone else.
            userData.element.setZIndex(this._zIndex + 1);
        } else {
            userData.element.setZIndex(this._zIndex);
        }
        userData.element.show();
        this._userDataByUserConnectionId.set(user.connectionId, userData);
    }

    /**
     * Remove a user from the selection manager.
     * @param user {User} - The user to remove.
     */
    private removeUser(user: HubUser): void {
        const userData = this._userDataByUserConnectionId.get(user.connectionId);
        if (userData == null)
            return;

        this._userDataByUserConnectionId.delete(user.connectionId)
        userData.element.remove();
    }
}
