// TODO: Make sure user logs in, or redirect to login page
// Then may get current user and share with child components
import { AfterViewInit, Component, OnInit, OnDestroy, ViewContainerRef } from "@angular/core";
import { ActivatedRoute } from "@angular/router";

import { MessageService } from "../../../../common/messaging/MessageService";
import { PageMessages } from "../Messages";
import { ViewState } from "../view/ViewState";

import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy";
import { SpreadsheetChangeManager } from "../services/SpreadsheetChangeManager";
import { EstimateLoader } from "../services/EstimateLoader";
import { Estimate } from "../data/Estimate";
import { WbsType } from "../data/WbsType";
import { CostType } from "../data/CostType";

import { AddItemToEstimate } from "../services/AddItemToEstimate";
import { UpdateToEstimate } from "../services/UpdateToEstimate";
import { EstimateSpreadsheetSharedData } from "../services/EstimateSpreadsheetSharedData";
import { CommandRouter } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter";
import { TwineException } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException";
import { EstimateCommandExecuter } from "../services/EstimateCommandExecuter";
import { EstimateDataSource } from "../data/EstimateDataSource"

import { EstimateItem } from "../data/EstimateItem";

@Component({
    selector: "twine-page",
    templateUrl: "./PageComponent.html",
    styleUrls: [
    ],
    providers: [
        ViewState,
        MessageService,
        SpreadsheetChangeManager,
        SpreadsheetUserManager,
        AddItemToEstimate,
        // Hm, need it here in order to load estimate properly
        // TODO: Separate _estimateSubject into simple class shared between modules, and handle estimate change and unload
        EstimateLoader,
        UpdateToEstimate,
        CommandRouter
    ]
})
export class PageComponent implements OnInit, AfterViewInit, OnDestroy {
    private _estimate: Estimate;
    private readonly _estimateCommandExecuter: EstimateCommandExecuter;

    constructor(
        private readonly _route: ActivatedRoute,
        private readonly _sharedData: EstimateSpreadsheetSharedData,
        private readonly _messageService: MessageService,
        private readonly _estimateLoader: EstimateLoader,
        private readonly _commandRouter: CommandRouter,
        //private readonly _addItemToEstimate: AddItemToEstimate,
        private readonly _multiUserManager: SpreadsheetUserManager,
        private readonly _changeManager: SpreadsheetChangeManager,
        private readonly _viewState: ViewState,
        private readonly _viewContainerRef: ViewContainerRef) {

        this._estimateCommandExecuter = new EstimateCommandExecuter(this);
        this._commandRouter.addCommandExecuter(this._estimateCommandExecuter);

        this._estimateLoader.estimate$.subscribe(estimate => {
            this._estimate = estimate;
            this._estimateCommandExecuter.commandStateChanged();
        });

        this._messageService.addHandler(
            PageMessages.requestWbsTypesList,
            message => this.publishWbsTypesList());

        this._messageService.addHandler(
            PageMessages.requestCostTypesList,
            message => this.publishCostTypesList());
    }

    ngOnInit(): void {
        console.log("Page Initialized");
        this._route.paramMap
            .subscribe(params => this._sharedData.populateFromParamMap(params));
        // TODO: FIX! Handle logging correctly.
        TwineException.setLogger({
            logException: ex => console.log(ex),
            logHttpResult: result => console.log(result)
        });
        // TODO: In future, insert browser implementations here, avoiding interferrence with unit test
    }

    ngAfterViewInit(): void {

        // Not sure if this is the right place for this.
        console.log("Loading Estimate");
        this._estimateLoader.load(
            this._sharedData.estimateId);
    }

    ngOnDestroy() {
        this._estimateLoader.simpleLoader.estimateUnloaded();
    }

    get estimate(): Estimate | undefined {
        return this._estimate;
    }

    get viewState(): ViewState {
        return this._viewState;
    }

    // Moved this to Spreadsheet since this is (for now) context sensitive based on the spreadsheet record type
    /*
    newItem() {
        let entityAdded = this._addItemToEstimate.addBlankItem(this._viewState);
        if (entityAdded)
            this._viewState.viewRecManager.refreshRows(entityAdded.typeId).then((rows) => {
            });
    }
    */

    loadMockEstimate() {
        let viewState = this._viewState;
        let estimate = viewState.viewRecParent as Estimate;
        if (estimate == undefined) {
            estimate = new Estimate(1, "Mock Estimate");
            viewState.viewRecParent = estimate;
        }

        EstimateDataSource.buildMockEstimate(estimate);
        viewState.refreshRows(EstimateItem.typeId);
    }

    private publishWbsTypesList(): void {

        let wbsTypes: WbsType[] = [];
        if (this.estimate) {
            wbsTypes = this.estimate.wbsTypes.getAll().sort((w1: WbsType, w2: WbsType) => w1.name == w2.name ? 0 : (w1.name < w2.name) ? -1 : 1);
        }

        this._messageService.sendMessage({
            id: "",
            type: PageMessages.publishWbsTypesList,
            content: JSON.stringify(wbsTypes.map(wbsType => wbsType.jsonAble()))
        });
    }

    private publishAddItemsList(): void {

        let items: EstimateItem[] = [];
        /*
        this._messageService.sendMessage({
            id: "",
            type: PageMessages.publishAddItemsList,
            content: JSON.stringify(items)
        });
        */
    }

    private publishCostTypesList(): void {
        let costTypes: CostType[] = [];
        if (this.estimate) {
            costTypes = this.estimate.costTypes.getAll();
        }

        this._messageService.sendMessage({
            id: "",
            type: PageMessages.publishCostTypesList,
            content: JSON.stringify(costTypes.map(costType => costType.jsonAble()))
        });
    }
}
