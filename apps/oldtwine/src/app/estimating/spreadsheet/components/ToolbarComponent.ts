// TODO: Remove? Looks like this component is obsolete

//import { Component, ChangeDetectorRef } from '@angular/core';

//import { ViewState } from '../view/ViewState'
//import { ViewUtils } from '../view/ViewUtils'
//import { EstimateLoader } from '../services/EstimateLoader'
//import { MessageService } from 'common/messaging/MessageService'
//import { ViewEditorMessages } from '../Messages'
//import { AddItemToEstimate } from '../services/AddItemToEstimate'
//import { CommandRouter } from '../services/CommandRouter'


//@Component({
//    selector: 'twine-toolbar',
//    templateUrl: './ToolbarComponent.html',
//    styleUrls: [
//        './ToolbarComponent.css'
//    ]
//})
//export class ToolbarComponent {
    
//    private _messageService: MessageService;
//    private _viewState: ViewState;
//    private _estimateLoader: EstimateLoader;
//    private _refresh: boolean;
//    private _addItemToEstimate: AddItemToEstimate;

//    constructor(viewState: ViewState, messageService: MessageService, estimateLoader: EstimateLoader, addItemToEstimate: AddItemToEstimate, private _commandRouter: CommandRouter) {

//        this._viewState = viewState;
//        this._messageService = messageService;
//        this._estimateLoader = estimateLoader;
//        this._addItemToEstimate = addItemToEstimate;

//        const firstView = ViewUtils.getViewInfoNameList()[0];
//        this.selectedViewInfoName = firstView;
//    }

//    // TODO: This was referenced by the template but not found.
//    // Figure out if this is still needed and what it should do.
//    get loadingStatus(): string {
//        return "";
//    }

//    // TODO: FIX! Replaced return null with empty string.  If that is not ok, change return type
//    // to string | null and then some other places will need to change.
//    get selectedViewInfoName(): string {
//        if (this._refresh)
//            return ""; //null;

//        const viewInfo = this._viewState.getViewInfo();
//        if (viewInfo == null)
//            return ""; //null;

//        return viewInfo.name;
//    }

//    set selectedViewInfoName(value: string) {
        
//        if (value === "@") {
//            this._messageService.sendMessage({
//                id: "",
//                type: ViewEditorMessages.show,
//                content: null
//            });

//            // Since the edit option can't actually be selected, we want the select
//            // box to stay on its previous value.  This forces it to do that, otherwise
//            // the edit option will be shown in the selected box.
//            // NOTE: There is probably a better way to do this in angular, 
//            // but I don't know what it is yet.
//            setTimeout(() => this._refresh = true);
//            setTimeout(() => this._refresh = false);

//        } else if (value !== "-") {
//            this._viewState.setViewInfo(ViewUtils.getViewInfo(value));
//        }
//    }

//    get selectedEstimateName(): string {
//        if(this._viewState.viewRecParent != null)
//            return this._viewState.viewRecParent.name;

//        return "---";
//    }

//    set selectedEstimateName(value: string) {
//        this._estimateLoader.loadByName(value);
//    }

//    get viewInfoNames(): string[] {
//        return ViewUtils.getViewInfoNameList();
//    }

//    get estimateNames(): string[] {
//        return [];
//    }

//    //decrementFocusCell(event) {
//    //    this._viewState.decrementFocusCell();
//    //}
    
//    //incrementFocusCell(event) {
//    //    this._viewState.incrementFocusCell();
//    //}

//    //addItem(event) {
//    //    this._addItemToEstimate.addBlankItem(this._viewState);
//    //}

//    //updateToDb(event) {
//    //    this._addItemToEstimate.SendWholeEstimateToDatabase(this._viewState);
//    //}

//    //loadMockEstimate(event) {
//    //    this._addItemToEstimate.loadMockEstimate(this._viewState);
//    //}

//    // TODO: This was referenced by the template but not found.
//    // Figure out if this is still needed and what it should do.
//    hideColumn(event) {

//    }

//    // TODO: This was referenced by the template but not found.
//    // Figure out if this is still needed and what it should do.
//    hideMenu(event) {

//    }
//}
