import { Component } from "@angular/core";

import { MessageService } from "../../../../common/messaging/MessageService"
import { ViewEditorMessages } from "../Messages"
import { ViewState } from "../view/ViewState"

import * as wj from "wijmo/wijmo"

@Component({
    selector: "twine-vieweditor",
    templateUrl: "./ViewEditorComponent.html",
    styleUrls: [
        "../styles/dragdrop.css"
    ]
})
export class ViewEditorComponent {

    private _messageService: MessageService;
    private _viewState: ViewState;

    private _isVisible: boolean;

    constructor(messageService: MessageService, viewState: ViewState) {

        this._messageService = messageService;
        this._viewState = viewState;

        // Hide the drop down when this message is called
        this._messageService.addHandler(
            ViewEditorMessages.show,
            message => this._isVisible = true);

        this._messageService.addHandler(
            ViewEditorMessages.hide,
            message => this._isVisible = false);
    }

    get isVisible(): boolean {
        return this._isVisible;
    }

    get viewInfoSorts(): wj.ObservableArray {
        return this._viewState.getViewInfoSorts();
    }

    // TODO: This was referenced by the template but not found.
    // Figure out if this is still needed and what it should do.
    showViewEditor(): void {

    }
}
