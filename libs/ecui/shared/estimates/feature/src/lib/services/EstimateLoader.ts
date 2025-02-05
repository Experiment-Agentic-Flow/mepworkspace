import { Injectable } from '@angular/core';
import { Location } from '@angular/common';
import { EstimateDataSource, EstimateDataSourceParts } from '../data/EstimateDataSource';
import { Estimate } from '../data/Estimate';
//OTM import { SpreadsheetHubConfiguration, SpreadsheetUserManager } from './SpreadsheetHubProxy';
//import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
// import { UpdateToEstimate } from './UpdateToEstimate';
// import { AddItemToEstimate } from './AddItemToEstimate';

/* TODO: Uncomment if needed
interface IEstimateLoader {
    saveEstimateField(fieldName: string, value: any);
}*/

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
export class EstimateLoader /*implements IEstimateLoader*/ {

    // Observable sources
    private _userInfoSubject = new Subject<Object>();
    private _userInfoObservable = this._userInfoSubject.asObservable();
    private _estimate: Estimate;
    public lastLoadedEstimateId = "";

    constructor(
        //OTM private _multiUserManager: SpreadsheetUserManager,
        public location: Location) {

    }

    loadMongo(estimate: Estimate, parts: EstimateDataSourceParts) {
        try {
            EstimateDataSource.connectEstimatePartsMongo(estimate, parts);
        }
        catch (error)  {
            //alert("oops: loadMongo: " + JSON.stringify(error));
        }
        finally {
          estimate.estimateIsLoaded();
        }
    }
}
