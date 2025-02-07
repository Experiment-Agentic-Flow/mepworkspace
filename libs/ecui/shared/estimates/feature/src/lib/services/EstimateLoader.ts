import { Injectable } from '@angular/core';
import { Location } from '@angular/common';
import { EstimateDataSource, EstimateDataSourceParts } from '../data/EstimateDataSource';
import { Estimate } from '../data/Estimate';

export enum EstimateLoaderLoadMode {
    Spreadsheet = 0,
    EditCostLibraryItems = 1,
}

// NOTE: This is just a quick wrapper around EstimateDataSource to provide
// an injectable that can be shared in the app.  EstimateDataSource and
// this class should probably just be one EstimateService or something like that.
@Injectable({ providedIn: "root" })
export class EstimateLoader /*implements IEstimateLoader*/ {

    // Observable sources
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
