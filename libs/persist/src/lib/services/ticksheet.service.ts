import { catchError, flatMap, map, take, concatMap, switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PersistConfigService } from '../config/services/persist-config.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter, SearchResultsViewModel, GridColumn } from '@hcworkspace/content-data';
import { LicenseFacade } from '../+state/license/license.facade';
import { FlatSystemsView, TakeoffPartView, CreateJobItemModel, CreateCustomBDItemModel, PersistConfig, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Region, Industry, PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { manufacturer } from '@hcworkspace/teklamep/shared/data-access-msds';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {
  discriminator: Discriminator;

  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private estimatesFacade: EstimatesFacade,
    private logsFacade: LogsFacade,
    private licenseFacade: LicenseFacade    
  ) { }

  getColumns(): Observable<GridColumn[]> {
    return of([
      {
        dataField: 'fittingEntryID',
        caption: 'Fitting Entry ID',
        visible: false
      },
      {
        dataField: 'base64Image',
        caption: 'Image',
        width: 80,
        allowFiltering: false,
        allowSorting: false,
        cellTemplate: 'cellTemplate'
      },
      {
        dataField: 'longDescription',
        caption: 'Item Description',
        width: 250
      },
      {
        dataField: 'materialName',
        caption: 'Material',
        width: 100
      },
      {
        dataField: 'installType',
        caption: 'Install Method',
        width: 100
      },
      {
        dataField: 'productLine',
        caption: 'Product Line',
        width: 160
      },
      {
        dataField: 'product',
        caption: 'Item Type',
        width: 90
      },
      {
        dataField: 'manufacturerName',
        caption: 'Manufacturer',
        width: 100
      },
      {
        dataField: 'fittingUnitsName',
        caption: 'Units'
      }
    ]);
  }

  getContentDataMechanical(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(uom => {
        //searchTerm.measurementSystem = !searchTerm.measurementSystem ? uom : searchTerm.measurementSystem;
        return this.httpClient
          .post<SearchResultsViewModel[]>(this.env.consumerURI, searchTerm)
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      }),
      map(data => {
        data.forEach(x => {
          x.base64Image = 'data:image/png;base64,' + x.base64Image;
        });
        return data;
      })
    );
  }

  getContentDataElectricalHttp(searchTerm: FittingDataFilter): Observable<any> {
    const url = `${this.env.topazURI}/Entities?count=${searchTerm.recordCount}&offset=${searchTerm.startRecordIndex}&searchterms=${searchTerm.searchWords}&backend=${this.env.topazDB}`;
        
    return this.httpClient
      .get<any[]>(url)
      .pipe(catchError(this.handleError('getContentDataElectrical', null)));
  }
  


  getAllManufacturersForElectricalContent(): Observable<any> {
    const url = `${this.env.topazURI}/Entities?&query=item.metadata.typeName==Common.Manufacturer&backend=${this.env.topazDB}`;
        
    return this.httpClient
      .get<any[]>(url)
      .pipe(catchError(this.handleError('getAllManufacturersForElectricalContent', null)));
  }

  getContentDataElectrical(searchTerm: FittingDataFilter): Observable<any> {
    return combineLatest([this.getAllManufacturersForElectricalContent(),this.getContentDataElectricalHttp(searchTerm)])
    .pipe(
      take(1),
      map(([manufacturersResults,searchResults]) => {
        let x = 0
        const mappedDataList = [];
        const manufacturerList = (<any>manufacturersResults).data;

        searchResults.data.forEach(item => {
           const mappedData = <SearchResultsViewModel>{}
           mappedData.fittingEntryID = item.id;

           item.attributeSets.forEach(attributeSet => {
             if (attributeSet.data.typeName === "Common.Product"){
              mappedData.longDescription = attributeSet.data.description;   
              mappedData.manufacturerName = manufacturerList.find(element => element.id === attributeSet.data.manufacturer).attributeSets[0].data.name; 
              
           
             }
             else if (attributeSet.data.typeName === "MEP.Labor.Accubid"){
               mappedData.trimbleLabor = attributeSet.data.accubidLabor;   
               mappedData.priceUnit = attributeSet.data.uom;   


             }
             else if (attributeSet.data.typeName === "MEP.Pricing.TradeService"){
              mappedData.trimbleLabor = attributeSet.data.accubidLabor;   
              mappedData.price = attributeSet.data.column3Price;

            }
            mappedData.topazData = item;
             
           });

          mappedDataList[x] = mappedData;
          x++;
        });
        return mappedDataList;
      })
    );
  }

  getFlatSystems(selectedId: string): Observable<FlatSystemsView[]> {
    combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUkLicense, isChLicense]) => {
        this.discriminator = isUkLicense ? Discriminator.UK : (isChLicense ? Discriminator.CH : Discriminator.US);
      })).subscribe();
    return this.httpClient.get<FlatSystemsView[]>(
      this.env.systemURI + '/listflattenedsystems/' + selectedId + '/' + this.discriminator);
  }

  getPicklistParts(takeoffPicklistId: string): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(
      this.env.picklistURI + '/listpicklistparts/' + takeoffPicklistId
    );
  }

  addCustomItem(customItem: CreateJobItemModel): Observable<string> {
    return this.httpClient.post<string>(this.env.picklistURI + '/addjobitem/', customItem, {
      responseType: 'text' as 'json'
    });
  }

  addBDItem(customItem: CreateCustomBDItemModel): Observable<string> {
    
    return this.httpClient.post<string>(this.env.picklistURI + '/addcustombditem/', customItem, {
      responseType: 'text' as 'json'
    });
  }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}
