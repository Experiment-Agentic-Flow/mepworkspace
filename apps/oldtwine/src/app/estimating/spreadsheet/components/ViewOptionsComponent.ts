import { ChangeDetectorRef, Component, EventEmitter, Output } from "@angular/core";

import { IContextPanelChild } from "./ContextPanelComponent"
import { MessageService } from "../../../../common/messaging/MessageService"
import { ViewEditorMessages, ViewStateMessages } from "../Messages"
import { ViewState } from "../view/ViewState"
import { ObservableArray } from "wijmo/wijmo";
import { LocalizationManager } from "../../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: "twine-viewoptions",
    templateUrl: "./ViewOptionsComponent.html",
    styleUrls: [
        "./ViewOptionsComponent.css",
        "../styles/dragdrop.css"
    ]
})
export class ViewOptionsComponent implements IContextPanelChild {

    @Output() makeActive = new EventEmitter<IContextPanelChild>();

    private _messageService: MessageService;
    private _changeDetector: ChangeDetectorRef;
    private _viewState: ViewState;

    // this list is bound to a angular 'foreah'
    private _fieldList: ObservableArray;

    constructor(
        messageService: MessageService,
        changeDetector: ChangeDetectorRef) {

        this._messageService = messageService;
        this._changeDetector = changeDetector;

        this._messageService.addHandler(
            ViewEditorMessages.show,
            message => this.makeActive.emit(this));

        this._messageService.addHandler(
            ViewStateMessages.publishFieldList,
            message => {
                const fields = JSON.parse(message.content);
                this._fieldList = new ObservableArray(fields);
                this._changeDetector.detectChanges();
            });
    }

    get name(): string {
        return "viewoptions";
    }

    get title(): string {
        return LocalizationManager.getElementText("ViewOptionsComponent_Title");
    }

    get headerClass(): string {
        return "vo-contextpanel-header";
    }

    get fieldList(): ObservableArray {
        return this._fieldList;
    }

    activate(): void {
        this._messageService.sendMessage({
            id: "",
            type: ViewStateMessages.requestFieldList,
            content: null
        });
    }

    deactivate(): void {
        // Tell the view editor to close.
        this._messageService.sendMessage({
            id: "",
            type: ViewEditorMessages.hide,
            content: null
        });
    }
}
