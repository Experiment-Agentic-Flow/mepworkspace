import { Injectable } from '@angular/core';
import { Location } from '@angular/common';
import { Observable, Subject } from "rxjs";
import { ViewState } from '../view/ViewState';
import { ViewUtils } from '../view/ViewUtils';
import { EstimateDataSource, EstimateDataSourceParts } from '../data/EstimateDataSource';
import { Estimate } from '../data/Estimate';
import { EstimateViewManager } from '../data/EstimateViewManager';
import { EstimateItem } from '../data/EstimateItem';
import { WbsLink } from '../data/WbsLink';
import { CostCenter } from '../data/CostCenter';
import { CostType } from '../data/CostType';
import { CostItem } from '../data/CostItem';
import { WbsType } from '../data/WbsType';
import { WbsItem } from '../data/WbsItem';
//OTM import { SpreadsheetHubConfiguration, SpreadsheetUserManager } from './SpreadsheetHubProxy';
import { HttpClient } from '@angular/common/http';
// import { UpdateToEstimate } from './UpdateToEstimate';
// import { AddItemToEstimate } from './AddItemToEstimate';

interface IEstimateLoader {
    saveEstimateField(fieldName: string, value: any);
}

export enum EstimateLoaderLoadMode {
    Spreadsheet = 0,
    EditCostLibraryItems = 1,
}

// Simple class to provide estimate loaded/unloaded subject and saving method
// EstimatesHeaderComponent needs it as well
// Uncomment if needed
/*@Injectable({ providedIn: "root" })
export class SimpleEstimateLoader {
    private _readOnly: boolean;

    // Observable sources
    private _estimateSubject = new Subject<Estimate>();
    private _estimateObservable = this._estimateSubject.asObservable();

    constructor() {
        this._readOnly = false;
    }

    get estimate$(): Observable<Estimate> {
        return this._estimateObservable;
    }

    get readOnly(): boolean {
        return this._readOnly;
    }

    estimateLoaded(estimate: Estimate) {
        // TODO: Set _readOnly using user permission
        this._estimateSubject.next(estimate);
    }

    estimateUnloaded() {
        this._estimateSubject.next();
    }

    saveEstimateField(fieldName: string, value: any) {
        if (this.actualLoader)
            this.actualLoader.saveEstimateField(fieldName, value);
    }

    actualLoader: IEstimateLoader;
}*/

// NOTE: This is just a quick wrapper around EstimateDataSource to provide
// an injectable that can be shared in the app.  EstimateDataSource and
// this class should probably just be one EstimateService or something like that.
@Injectable({ providedIn: "root" })
export class EstimateLoader implements IEstimateLoader {

    // Observable sources
    private _userInfoSubject = new Subject<Object>();
    private _userInfoObservable = this._userInfoSubject.asObservable();
    private _estimate: Estimate;
    private loading = false;
    public lastLoadedEstimateId: string = "";

    constructor(
        //public simpleLoader: SimpleEstimateLoader,
        //private _http: HttpClient,
        //private _viewState: ViewState,
        //OTM private _multiUserManager: SpreadsheetUserManager,
        // public addItemToEstimate: AddItemToEstimate,
        // public updateToEstimate: UpdateToEstimate,
        public location: Location) {

        //if (this.simpleLoader)
         //   this.simpleLoader.actualLoader = this;
    }

    // get estimate$(): Observable<Estimate> {
    //     return this.simpleLoader.estimate$;
    // }

    // get userInfo$(): Observable<Object> {
    //     return this._userInfoObservable;
    // }

    // get readOnly(): boolean {
    //     return this.simpleLoader.readOnly;
    // }

    // Uncomment if needed
    /*ensureIsArray(value: any): any {
        if (Array.isArray(value))
            return value;

        console.log("ensureIsArray() expected an array here but did not get one: ");
        return [];
    }

    toArray<T>(value: Array<T>): Array<T> {
        if (Array.isArray(value))
            return value;

        console.log("toArray() expected an array here but did not get one");

        return [];
    }*/

    //estimatesList: Array<Estimate>;

    // // Temporary.  Remove when no longer a prototype.
    // loadByName(estimateName: string) {
    //     const lastChar = estimateName.substr(estimateName.length - 1);
    //     ViewUtils.setProgress("Reading Estimate From Server...");
    //     this.load(lastChar);
    // }

    // // Convert json estimate data from the db into a real Estimate, Pinocchio!
    // jsonToEstimate(json: any, estimateId: string): Estimate {

    //     let estimate = new Estimate(estimateId);
    //     let parts = new EstimateDataSourceParts();

    //     // Get properties for header component
    //     estimate.name = Object.defaultIfUndefined<string>(json.name, "");
    //     estimate.readOnly = Object.defaultIfUndefined<boolean>(json.readOnly, false);
    //     estimate.connectId = Object.defaultIfUndefined<string>(json.connectId, "");
    //     estimate.thumbnailId = Object.defaultIfUndefined<string>(json.thumbnailId, "");
    //     estimate.createdOn = Object.defaultIfUndefined(json.createdOn, new Date());
    //     estimate.lastModifiedOn = Object.defaultIfUndefined(json.lastModifiedOn, new Date());
    //     estimate.lastModifiedBy = Object.defaultIfUndefined(json.lastModifiedBy, "");

    //     // lets make sure they really are arrays, return empty array if not
    //     parts.estimateItems = this.ensureIsArray(json.items) as Array<EstimateItem>;
    //     parts.systemWbsTypes = this.ensureIsArray(json.systemWbsTypes) as Array<WbsType>;
    //     parts.wbsTypes = this.ensureIsArray(json.wbsTypes) as Array<WbsType>;
    //     parts.wbsItems = this.ensureIsArray(json.wbses) as Array<WbsItem>;
    //     parts.wbsLinks = this.ensureIsArray(json.wbsLinks) as Array<WbsLink>;
    //     parts.costTypes = this.ensureIsArray(json.costTypes) as Array<CostType>;
    //     parts.costCenters = this.ensureIsArray(json.costCenters) as Array<CostCenter>;
    //     parts.costItems = this.ensureIsArray(json.costs) as Array<CostItem>;

    //     parts.estimateItems.forEach(item => { EstimateItem.promoteJSONRec(item, estimate); });
    //     parts.systemWbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });
    //     parts.wbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });
    //     parts.wbsItems.forEach(item => { WbsItem.promoteJSONRec(item, estimate); });
    //     parts.wbsLinks.forEach(item => { WbsLink.promoteJSONRec(item, estimate); });
    //     parts.costTypes.forEach(item => { CostType.promoteJSONRec(item, estimate); });
    //     //??? parts.costCenters.forEach(item => { CostCenter.promoteJSONRec(item, estimate); });
    //     parts.costItems.forEach(item => { CostItem.promoteJSONRec(item, estimate); });

    //     EstimateDataSource.connectEstimateParts(estimate, parts);

    //     return estimate;
    // }

    //load an estimate
    // load(estimateId: string, loadMode: EstimateLoaderLoadMode = EstimateLoaderLoadMode.Spreadsheet) {
    //     let isCostLibrary = false;

    //     let url = "api/estimating/estimates/" + estimateId;

    //     if (loadMode == EstimateLoaderLoadMode.Spreadsheet) {
    //         url += "/spreadsheet";
    //         this.lastLoadedEstimateId = estimateId;
    //     }
    //     else if (loadMode == EstimateLoaderLoadMode.EditCostLibraryItems) {
    //         url += "/costlibrary";
    //         isCostLibrary = true;
    //     }

    //     let parts = new EstimateDataSourceParts();

    //     const estimate = new Estimate(estimateId);
    //     estimate.isCostLibrary = isCostLibrary;

    //     estimate.addItemToDbEstimate = this.addItemToEstimate;
    //     estimate.updateToDbEstimate = this.updateToEstimate;

    //     let timeStart = Date.now();
    //     let timePassed = 0;

    //     console.log("getEstimateData Promise started");

    //     this._http.get<any>(url).subscribe(
    //         data => {
    //             let timeStart2 = 0;
    //             var json = data;

    //             timePassed = ((Date.now() - timeStart) / 1000);
    //             console.log("http.get completed, total load time was " + timePassed + " seconds.");

    //             // todo: replace below code with jsonToEstimate(estimateId) when we no longer need the console logging

    //             // Get properties for header component
    //             estimate.name = Object.defaultIfUndefined <string>(json.name, "");
    //             estimate.readOnly = Object.defaultIfUndefined<boolean>(json.readOnly, false);
    //             estimate.connectId = Object.defaultIfUndefined<string>(json.connectId, "");
    //             estimate.thumbnailId = Object.defaultIfUndefined<string>(json.thumbnailId, "");
    //             estimate.createdOn = Object.defaultIfUndefined(json.createdOn, new Date());
    //             estimate.lastModifiedOn = Object.defaultIfUndefined(json.lastModifiedOn, new Date());
    //             estimate.lastModifiedBy = Object.defaultIfUndefined(json.lastModifiedBy, "");

    //             timeStart2 = Date.now();


    //             // lets make sure they really are arrays, return empty array if not
    //             parts.estimateItems = this.ensureIsArray(json.items) as Array<EstimateItem>;
    //             parts.wbsTypes = this.ensureIsArray(json.wbsTypes) as Array<WbsType>;
    //             parts.systemWbsTypes = this.ensureIsArray(json.systemWbsTypes) as Array<WbsType>;
    //             parts.wbsItems = this.ensureIsArray(json.wbses) as Array<WbsItem>;
    //             parts.wbsLinks = this.ensureIsArray(json.wbsLinks) as Array<WbsLink>;
    //             parts.costTypes = this.ensureIsArray(json.costTypes) as Array<CostType>;
    //             parts.costCenters = this.ensureIsArray(json.costCenters) as Array<CostCenter>;
    //             parts.costItems = this.ensureIsArray(json.costs) as Array<CostItem>;
 
    //             parts.estimateItems.forEach(item => { EstimateItem.promoteJSONRec(item, estimate); });
    //             parts.wbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });
    //             parts.systemWbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });
    //             parts.wbsItems.forEach(item => { WbsItem.promoteJSONRec(item, estimate); });
    //             parts.wbsLinks.forEach(item => { WbsLink.promoteJSONRec(item, estimate); });
    //     //???        parts.costCenters.forEach(item => { CostCenter.promoteJSONRec(item, estimate); });
    //             parts.costTypes.forEach(item => { CostType.promoteJSONRec(item, estimate); });
    //             parts.costItems.forEach(item => { CostItem.promoteJSONRec(item, estimate); });

    //             timePassed = ((Date.now() - timeStart2) / 1000);
    //             console.log("records promoted to prototyped objects, total time was " + timePassed + " seconds.");

    //             EstimateDataSource.connectEstimateParts(estimate, parts);

    //             // Publish
    //             this.simpleLoader.estimateLoaded(estimate);

    //             this._estimate = estimate;
    //             estimate.estimateIsLoaded();

    //           /*OTM

    //             const config: SpreadsheetHubConfiguration = {
    //                 organizationId: "",
    //                 projectId: "",
    //                 estimateId: estimateId
    //             }

    //             this._multiUserManager.beginMultiUserSession(config);
    //           */
    //          },
    //         error => {
    //             console.log(error);
    //             alert(error.message);
    //         });

        
    //     /*
    //     EstimateDataSource.getEstimate(this.location.prepareExternalUrl(""), orgId, projectId, estimateId)
    //         .then((estimate: Estimate) => {

    //             estimate.messageService = this._viewState.messageService;

    //             this._readOnly = estimate.readOnly;

    //             // Names must match those in C# EstimateInfo
    //             this._viewState.viewRecParent = estimate;
    //             // Publish
    //             this._estimateSubject.next(estimate);

    //             estimate.estimateIsLoaded();

    //             let test = estimate.estimateItemFieldInfos;

    //             this._viewState.refreshRows(EstItem.typeId);

    //             const config: SpreadsheetHubConfiguration = {
    //                 organizationId: orgId,
    //                 projectId: projectId,
    //                 estimateId: estimateId
    //             }

    //             this._multiUserManager.beginMultiUserSession(config);
    //         });
    //     */
    // }

    saveEstimateField(fieldName: string, value: any) {
        // let estimate = this._estimate;

        // if (estimate != undefined) {
        //     estimate.setFieldValue(fieldName, value);

        //     let changes = {};

        //     changes[fieldName] = value;
        
        //     const url = this.location.prepareExternalUrl(`api/estimating/estimates/${estimate.id}`);

        //     this._http.patch(url, changes).subscribe(
        //         data => {
        //             console.log("Success:" + data);
        //         },
        //         error => {
        //             console.log("Error: "+ error);
        //         }
        //     );
        // }
    }

/*
    getEstimateList() {
        const url = this.appLocation.baseUrlNoApp + "wapi/orgs/" + this.sharedData.organizationId + "/projects/" + this.sharedData.projectId + "/estimates";
        $.getJSON(url)
            .fail((jqxhr, statusText, error) => {
                console.log(`Fail to getEstimateList: json=${jqxhr}, statusText=${statusText}, error=${error}`);
            })
            .then((json, statusText, xhr) => {
                this.estimatesList = json;
            });
    }
*/


    loadMongo(estimate: Estimate, parts: EstimateDataSourceParts) {

        if (this.loading) {
            let breakpoint = 0;
        }
        else {
            try {
                this.loading = true;
                // estimate.addItemToDbEstimate = this.addItemToEstimate;
                // estimate.updateToDbEstimate = this.updateToEstimate;

                EstimateDataSource.connectEstimatePartsMongo(estimate, parts);
            }
            catch (error)  {
                //alert("oops: loadMongo: " + JSON.stringify(error));
            }
            finally {
              this.loading = false;
              estimate.estimateIsLoaded();
            }
        }
    }

}
