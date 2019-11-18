import { switchMap } from 'rxjs/operators';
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
    return this.httpClient.get<CatalogFolder[]>(this.config.estimateURI + '/consumer').pipe(
      catchError(this.handleError('consumer', null)
      ));
  }

  getSchedule(id: string): Observable<ScheduleFittings> {
    return this.httpClient.get<ScheduleFittings>(this.config.estimateURI + '/consumer/getschedule/' + id).pipe(
      catchError(this.handleError('get schedule', null)
      ));
  }

  publishPicklists(): Observable<SeedSystemPayload> {
    return this.httpClient.get<SeedSystemPayload>(this.config.estimateURI + '/system/publishseed').pipe(
      catchError(this.handleError('publishPicklists', null)
      ));
  }

  discardDirtyPicklists(context: ContextSetting): Observable<SeedSystemPayload> {
    return this.httpClient.get<SeedSystemPayload>(this.config.estimateURI + '/system/discarddirty/' + context).pipe(
      catchError(this.handleError('discardDirtyPicklists', null)
      ));
  }

  getFittingDetail(id: string): Observable<FittingDetail> {
    return this.httpClient.get<FittingDetail>(this.config.estimateURI + '/consumer/fittingentryid/' + id).pipe(
      catchError(this.handleError('get fitting detail', null)
      ));
  }

  getFittingPricing(id: string, key: number, size: string, estimateId: string): Observable<PricingViewModel> {
    return this.httpClient.get<PricingViewModel>(this.config.estimateURI + '/consumer/fittingpricing/' + estimateId + '/' + id.toString() + '/' + key + '/' + size).pipe(
      catchError(this.handleError('get fitting pricing', null)
      ));
  }

  getFittingDetailCustomer(id: string): Observable<FittingDetailCustomer> {
    return this.httpClient.get<FittingDetailCustomer>(this.config.estimateURI + '/consumer/fittingentryid/' + id).pipe(
      catchError(this.handleError('get fitting detail customer', null)
      ));
  }

  getSystems(context: string): Observable<SystemViewModel[]> {
    let url = this.config.estimateURI;
    switch (context) {
      case 'SEED':
        url = url + '/system/seed';
        break;
      case 'TENANT':
        url = url + '/system/tenant';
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
        return this.httpClient.get<SystemSetupViewModel[]>(this.config.estimateURI + '/system/systemsetup/'+ discriminator + '?api-version=2.0').pipe(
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
        return this.httpClient.get<SystemSetupViewModel[]>(this.config.estimateURI + '/system/systemsetup/' + id + '/' + discriminator + '?api-version=2.0').pipe(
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
        return this.httpClient.get<PickListSetupViewModel[]>(this.config.estimateURI + '/picklist/estimatelist/' + id + '/' + discriminator + '?api-version=2.0').pipe(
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
        return this.httpClient.post<SystemSetupPayload>(this.config.estimateURI + '/system/systemsetup', systems).pipe(
          catchError(this.handleError('save estimate systems setup', null))
        );
      })
    );
  }

  getManufacturers(): Observable<ManufacturerViewModel[]> {
    return this.httpClient.get<ManufacturerViewModel[]>(this.config.estimateURI + '/consumer/listallbdmanufacturer').pipe(
      catchError(this.handleError('get manufacturer list', null)
      ));
  }

  getSeedPicklists(): Observable<PickListViewModel[]> {
    return this.httpClient.get<PickListViewModel[]>(this.config.estimateURI + '/picklist/seed').pipe(
      catchError(this.handleError('get seed picklists', null)
      ));
  }

  saveSeedSystems(systems: SystemViewModel[]): Observable<SystemViewModel[]> {
    return this.httpClient.post<SystemViewModel[]>(this.config.estimateURI + '/system', systems).pipe(
      catchError(this.handleError('save seeed systems', null))
    );
  }

  saveSeedPicklists(picklists: PickListViewModel[]): Observable<PickListViewModel[]> {
    return this.httpClient.post<PickListViewModel[]>(this.config.estimateURI + '/picklist/seed', picklists).pipe(
      catchError(this.handleError('save seeed picklists', null))
    );
  }

  addCustomsize(payload: CustomSizeData): Observable<string[]> {
    return this.httpClient.post<string[]>(this.config.estimateURI + '/picklist/addcustomsize', payload);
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



