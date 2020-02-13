import { switchMap, delay } from 'rxjs/operators';
import { SystemSetupPayload, SystemSetupViewModel, PickListSetupViewModel } from './../../+state/picklist/picklists.reducer';
import { ManufacturerViewModel } from './../models/manufacturer.model';
import { Observable, of, Subject, BehaviorSubject } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { PersistConfig } from '../../config/models/PersistConfig';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { CatalogFolder } from '../models/folder-model';
import { catchError, take } from 'rxjs/operators';
import { ScheduleFittings } from '../models/scheduleFittings-model';
import { FittingDetail } from '../models/fittingDetail-model';
import { FittingDetailCustomer } from '../models/fittingDetailCustomer-model';
import { PricingViewModel } from '../models/pricingview-model';
import { PickListViewModel, SystemViewModel, CustomSizeData, ContextSetting, SeedSystemPayload } from '../models/picklist.model';
import { Discriminator } from 'libs/adminpicklist/src/lib/model/discriminator.model';
import { LicenseFacade } from '../../+state/license/license.facade';

@Injectable({
  providedIn: 'root'
})
export class ItemService {

  // devnote: need behavior subject so we can intialize it which allows
  // first time call from app to get that first value
  private systemsToUpdate: BehaviorSubject<SystemViewModel[]> = new BehaviorSubject(null);
  onSystemsToUpdate = this.systemsToUpdate.asObservable();

  private allpicklistToUpdate: BehaviorSubject<PickListViewModel[]> = new BehaviorSubject(null);
  onAllPicklistToUpdate = this.allpicklistToUpdate.asObservable();

  private picklistToUpdate: BehaviorSubject<PickListViewModel> = new BehaviorSubject(null);
  onPicklistToUpdate = this.picklistToUpdate.asObservable();

  private picklistToDelete: BehaviorSubject<PickListViewModel> = new BehaviorSubject(null);
  onPicklistToDelete = this.picklistToDelete.asObservable();

  private picklistNameUnique: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPicklistNameUnique = this.picklistNameUnique.asObservable();

  private partUnique: BehaviorSubject<boolean> = new BehaviorSubject(null);
  onPartUnique = this.partUnique.asObservable();

  private partsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPartsReorderd = this.partsReordered.asObservable();

  private partCrudRequest: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPartCrudRequest = this.partCrudRequest.asObservable();

  private picklistsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPicklistsReorderd = this.picklistsReordered.asObservable();

  private systemsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onSystemsReorderd = this.systemsReordered.asObservable();

  private picklistDeleted: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPicklistDeleted = this.picklistDeleted.asObservable();

  private picklistsPublished: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPicklistsPublished = this.picklistsPublished.asObservable();

  private picklistsRevertChanges: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onPicklistsRevertChanges = this.picklistsRevertChanges.asObservable();

  private selectedSchedule = new Subject<string>();
  private selectedFitting = new Subject<string>();
  private fittingAddedToCatalog = new Subject<FittingDetail>();

  onScheduleSelected = this.selectedSchedule.asObservable();

  onFittingSelected = this.selectedFitting.asObservable();

  onFittingAddedToCatalog = this.fittingAddedToCatalog.asObservable();

  scheduleSelected(id: string) {
    this.selectedSchedule.next(id);
  }

  fittingSelected(id: string) {
    this.selectedFitting.next(id);
  }


  fittingAdded(fitting: FittingDetail) {
    this.fittingAddedToCatalog.next(fitting);
  }


  constructor(@Inject(PersistConfigService) public config: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade, private licenseFacade: LicenseFacade) {
   }

  systemsSentToUpdate(systems: SystemViewModel[]) {
    this.systemsToUpdate.next(systems);
  }

  allPicklistsSentToUpdate(picklists: PickListViewModel[]) {
    this.allpicklistToUpdate.next(picklists);
  }

  picklistSentToUpdate(picklist: PickListViewModel) {
    this.picklistToUpdate.next(picklist);
  }

  picklistSentToDelete(picklist: PickListViewModel) {
    this.picklistToDelete.next(picklist);
  }

  picklistNameCheckUnique(isUnique: boolean) {
    this.picklistNameUnique.next(isUnique);
  }

  partsCheckReordered(isReordered: boolean) {
    this.partsReordered.next(isReordered);
  }

  partCheckCrud(isCruding: boolean) {
    this.partCrudRequest.next(isCruding);
  }

  picklistsCheckReordered(isReordered: boolean) {
    this.picklistsReordered.next(isReordered);
  }

  systemsCheckReordered(isReordered: boolean) {
    this.systemsReordered.next(isReordered);
  }

  picklistsCheckPublished(isPicklistsPublished: boolean) {
    this.picklistsPublished.next(isPicklistsPublished);
  }

  picklistsCheckDeleted(isPicklistDeleted: boolean) {
    this.picklistDeleted.next(isPicklistDeleted);
  }

  picklistsCheckRevertChanges(isPicklistRevertChagnes: boolean) {
    this.picklistsRevertChanges.next(isPicklistRevertChagnes);
  }

  partCheckUnique(isUnique: boolean) {
    this.partUnique.next(isUnique);
  }
  getNextGenCatalog(): Observable<CatalogFolder[]> {
    return this.httpClient.get<CatalogFolder[]>(this.config.consumerURI).pipe(
      catchError(this.handleError('consumer', null)
      ));
  }

  getSchedule(id: string): Observable<ScheduleFittings> {
    return this.httpClient.get<ScheduleFittings>(this.config.consumerURI + '/getschedule/' + id).pipe(
      catchError(this.handleError('get schedule', null)
      ));
  }

  publishPicklists(discriminator: Discriminator): Observable<SeedSystemPayload> {
    return this.httpClient.get<SeedSystemPayload>(this.config.systemURI + '/publishseed/' + discriminator).pipe(
      catchError(this.handleError('publishPicklists', null)
      ));
  }

  discardDirtyPicklists(context: ContextSetting, discriminator: Discriminator): Observable<SeedSystemPayload> {
    return this.httpClient.get<SeedSystemPayload>(this.config.systemURI + '/discarddirty/' + context + '/' + discriminator).pipe(
      catchError(this.handleError('discardDirtyPicklists', null)
      ));
  }

  getFittingDetail(id: string): Observable<FittingDetail> {
    return this.httpClient.get<FittingDetail>(this.config.consumerURI + '/fittingentryid/' + id).pipe(
      catchError(this.handleError('get fitting detail', null)
      ));
  }

  getFittingPricing(id: string, key: number, size: string, estimateId: string): Observable<PricingViewModel> {

    if (this.config.useTakeoffV2) {
      const fakePricing: PricingViewModel = {'fittingId': id, 'price': 0, 'labor': 0, 'itemSize': size, 'key': key};

      return of(fakePricing).pipe( delay(10));
    }
    else {
      return this.httpClient.get<PricingViewModel>(this.config.consumerURI + '/fittingpricing/' + estimateId + '/' + id.toString() + '/' + key + '/' + size).pipe(
        catchError(this.handleError('get fitting pricing', null)
        ));
    }
  }

  getFittingDetailCustomer(id: string): Observable<FittingDetailCustomer> {
    return this.httpClient.get<FittingDetailCustomer>(this.config.consumerURI + '/fittingentryid/' + id).pipe(
      catchError(this.handleError('get fitting detail customer', null)
      ));
  }

  getSystems(context: string): Observable<SystemViewModel[]> {
    let url = this.config.systemURI;
    switch (context) {
      case 'SEED':
        url = url + '/seed';
        break;
      case 'TENANT':
        url = url + '/tenant';
        break;
      default:
        break;
    }
    return this.httpClient.get<SystemViewModel[]>(url).pipe(
      catchError(this.handleError('get systems ' + context, null)
      ));
  }

  getEstimateSystemSetup(): Observable<SystemSetupViewModel[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1),
      switchMap( isUKLicense => {
        const discriminator = isUKLicense ? Discriminator.UK : Discriminator.US;
        return this.httpClient.get<SystemSetupViewModel[]>(this.config.systemURI + '/systemsetup/'+ discriminator).pipe(
          catchError(this.handleError('get estimate system setup, context is tenant', null)
        ));
      })
    );
  }

  getEstimateSystemSetupForEstimate(id: string): Observable<SystemSetupViewModel[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1),
      switchMap(isUKLicense => {
        const discriminator = isUKLicense ? Discriminator.UK : Discriminator.US;
        return this.httpClient.get<SystemSetupViewModel[]>(this.config.systemURI + '/systemsetup/' + id + '/' + discriminator).pipe(
          catchError(this.handleError('get estimate system setup, context is estimate', null)
        ));
      })
    );
  }

  getEstimateTenantSetup(id: string): Observable<PickListSetupViewModel[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1),
      switchMap(isUKLicense => {
        const discriminator = isUKLicense ? Discriminator.UK : Discriminator.US;
        return this.httpClient.get<PickListSetupViewModel[]>(this.config.picklistURI + '/estimatelist/' + id + '/' + discriminator).pipe(
          catchError(this.handleError('get estimate tenant picklist setup, context is tenant', null)
        ));
      })
    );
  }

  saveEstimateSystemSetup(systems: SystemSetupPayload): Observable<SystemSetupViewModel[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1),
      switchMap(isUKLicense => {
        systems.discriminator = isUKLicense ? Discriminator.UK : Discriminator.US;
        return this.httpClient.post<SystemSetupPayload>(this.config.systemURI + '/systemsetup', systems).pipe(
          catchError(this.handleError('save estimate systems setup', null))
        );
      })
    );
  }

  getManufacturers(): Observable<ManufacturerViewModel[]> {
    return this.httpClient.get<ManufacturerViewModel[]>(this.config.consumerURI + '/listallbdmanufacturer').pipe(
      catchError(this.handleError('get manufacturer list', null)
      ));
  }

  getSeedPicklists(): Observable<PickListViewModel[]> {
    return this.httpClient.get<PickListViewModel[]>(this.config.picklistURI + '/seed').pipe(
      catchError(this.handleError('get seed picklists', null)
      ));
  }

  saveSeedSystems(systems: SystemViewModel[]): Observable<SystemViewModel[]> {
    return this.httpClient.post<SystemViewModel[]>(this.config.systemURI, systems).pipe(
      catchError(this.handleError('save seeed systems', null))
    );
  }

  saveSeedPicklists(picklists: PickListViewModel[]): Observable<PickListViewModel[]> {
    return this.httpClient.post<PickListViewModel[]>(this.config.picklistURI + '/seed', picklists).pipe(
      catchError(this.handleError('save seeed picklists', null))
    );
  }

  addCustomsize(payload: CustomSizeData): Observable<string[]> {
    return this.httpClient.post<string[]>(this.config.picklistURI + '/addcustomsize', payload);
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



