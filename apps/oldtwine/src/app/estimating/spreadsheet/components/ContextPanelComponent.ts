import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, QueryList, ViewChild, ViewChildren } from "@angular/core";

import { MessageService } from "../../../../common/messaging/MessageService"
import { ContextPanelMessages } from "../Messages"
import { WindowProvider, WindowWrapper } from "../../../../common/utilities/WindowProvider"

/*These are the components that will be hosted in the panel and must implement the IContextPanelChild interface*/

@Component({
    selector: "twine-contextpanel",
    templateUrl: "./ContextPanelComponent.html",
    styleUrls: [
        "./ContextPanelComponent.css"
    ]
})
export class ContextPanelComponent implements AfterViewInit {

    @ViewChild("root", { static: true }) root: ElementRef;
    @ViewChildren("child") children: QueryList<IContextPanelChild>;

    private _activeChild: IContextPanelChild | null;
    private _initialActivation: string;
    private _child: WindowWrapper | null;

    private _onChildInitiatedClose: () => string;

    constructor(
        private readonly _messageService: MessageService,
        private readonly _changeDetector: ChangeDetectorRef,
        private readonly _windowProvider: WindowProvider) {

            // Not a popout, so listen for popin/close messages.
            _messageService.addHandler(
                ContextPanelMessages.popin,
                message => {

                    if (this._child != null) {
                        // Unhook from and close the child window.
                        this._child.onBeforeUnloaded(this._onChildInitiatedClose, true);
                        this._child.close();
                        this._child = null;
                    }
                }
        );

        //this.messageService.addHandler(
        //    ViewEditorMessages.show,
        //    message => this.makeActive());

        //this.messageService.addHandler(
        //    ViewEditorMessages.hide,
        //    message => this.close());


        this._windowProvider.onBeforeUnloaded(() => {
            if (this._child)
                this._child.close();

            return null;
        });
    }

    ngAfterViewInit() {
        // If there is no child to activate to start, so we don't need to continue.
        if (this._initialActivation == null)
            return;

        this.makeActive();
    }

    // NOTE: This was used when the context menu could pop-out of the window.
    // Left here so compiler doesn't complain, but not currently being used.
    get isPoppedOut(): boolean {
        return false;
    }

    get activeChild(): IContextPanelChild | null {
        return this._activeChild;
    }

    makeActive() {
        const activateMe = <IContextPanelChild>this.children.find((c) => c.name === this._initialActivation);
        this.onMakeActive(activateMe);
    }

    onMakeActive(child: IContextPanelChild): void {

        // No need to continue if it is already active.
        if (this._activeChild === child)
            return;

        // Deactivate the previous panel
        if (this._activeChild != null)
            this._activeChild.deactivate();

        // Update the child
        this._activeChild = child;

        // Activate the new child
        if (this._activeChild != null)
            this._activeChild.activate();

        // Watch it
        this._changeDetector.detectChanges();

        // Refresh the UI
        this.refreshLayout();
    }

    close(): void {

        this._activeChild = null;
        //this.children.forEach(c => c.deactivate());
        this.refreshLayout();
    }

    private refreshLayout(): void {
        //FlexGridSizeHelper.NotifyResize();
    }
}

export interface IContextPanelChild {
    name: string;
    title: string;
    headerClass: string;

    activate(): void;
    deactivate(): void;
}
