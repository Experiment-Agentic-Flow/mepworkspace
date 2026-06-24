import { Injectable } from '@angular/core';
import { EstimateDataSource } from '../data/estimate-data-source';
import { EstimateDataSourceParts } from '../data/estimate-data-source-parts';
import { Estimate } from '../data/estimate';

export enum EstimateLoaderLoadMode {
  Spreadsheet = 0,
  EditCostLibraryItems = 1,
}

// NOTE: This is just a quick wrapper around EstimateDataSource to provide
// an injectable that can be shared in the app.  EstimateDataSource and
// this class should probably just be one EstimateService or something like that.
@Injectable({ providedIn: "root" })
export class EstimateLoader {
  public loadMongo(estimate: Estimate, parts: EstimateDataSourceParts) {
    try {
      EstimateDataSource.connectEstimatePartsMongo(estimate, parts);
    } finally {
      estimate.estimateIsLoaded();
    }
  }
}
