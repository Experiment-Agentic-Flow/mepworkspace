import { ChangeDetectorRef, Component, EventEmitter, Output } from "@angular/core";

import { IContextPanelChild } from "./ContextPanelComponent"
import { MessageService } from "../../../../common/messaging/MessageService"
import { WbsTypesListPanelMessages, PageMessages } from "../Messages"

import { ViewState } from "../view/ViewState"
import { ObservableArray } from "wijmo/wijmo";
import { ViewInfoLoader } from "../services/ViewInfoLoader"
import { LocalizationManager } from "../../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: "twine-wbstypeslist",
    templateUrl: "./WbsTypesListComponent.html",
    styleUrls: [
        "./WbsTypesListComponent.css"
    ]
})
export class WbsTypesListComponent implements IContextPanelChild {

    @Output() makeActive = new EventEmitter<IContextPanelChild>();

    private _messageService: MessageService;
    private _changeDetector: ChangeDetectorRef;
    private _viewState: ViewState;
    private _viewInfoLoader: ViewInfoLoader;

    // this list is bound to a angular 'foreah'
    private _wbsTypesList: ObservableArray;
    private _selectedWbsTypeCode: string;

    constructor(
        messageService: MessageService,
        viewState: ViewState,
        viewInfoLoader: ViewInfoLoader,
        changeDetector: ChangeDetectorRef) {

        this._selectedWbsTypeCode = "";
        this._messageService = messageService;
        this._viewState = viewState;
        this._changeDetector = changeDetector;
        this._viewInfoLoader = viewInfoLoader;

        this._messageService.addHandler(
            WbsTypesListPanelMessages.show,
            message => {
                this.makeActive.emit(this);
            });

        this._messageService.addHandler(
            WbsTypesListPanelMessages.hide,
            message => {
                let breakpoint = 1;
                //this.makeActive.emit(this);
            });


        this._messageService.addHandler(
            PageMessages.publishWbsTypesList,
            message => {
                const wbsTypes = JSON.parse(message.content);
                this._wbsTypesList = new ObservableArray(wbsTypes);
                this._changeDetector.detectChanges();
            });
    }

    get name(): string {
        return "wbstypeslist";
    }

    get title(): string {
        return LocalizationManager.getElementText("WbsTypesListComponent_Title");
    }

    get headerClass(): string {
        return "wtl-contextpanel-header";
    }

    get wbsTypesList(): ObservableArray {
        return this._wbsTypesList;
    }

    get selectedWbsTypeCode(): string {
        return this._selectedWbsTypeCode;
    }

    set selectedWbsTypeCode(value: string) {

        this._selectedWbsTypeCode = value;

        let viewInfo = this._viewInfoLoader.getByName("WbsItem - flat");

        viewInfo.viewRecSubTypeCode = this._selectedWbsTypeCode;

        this._viewState.setViewInfo(viewInfo);
    }

    onClick(code: string) {
        let viewInfo = this._viewInfoLoader.getByName("WbsItem - flat");

        this._selectedWbsTypeCode = code;

        viewInfo.viewRecSubTypeCode = code;

        this._viewState.setViewInfo(viewInfo);
    }

    activate(): void {
        this._messageService.sendMessage({
            id: "",
            type: PageMessages.requestWbsTypesList,
            content: null
        });
    }

    deactivate(): void {
    }
}
