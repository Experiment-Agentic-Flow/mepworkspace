import { Injectable, Inject } from '@angular/core';
import { BehaviorSubject, Observable, of, combineLatest } from 'rxjs';
import {
  Discriminator,
  DiscriminatorIndustry,
  PickListViewModel,
  ContextSetting,
  FittingDetail
} from '@hcworkspace/data-models/estimate-models';
import { PicklistDataAccessConfig } from '../config/picklist.config';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from '@hcworkspace/persist';
import { catchError, delay, take, map, switchMap } from 'rxjs/operators';
import { SystemSetupViewModel } from '../models/system-setup-view.model';
import { PickListSetupViewModel } from '../models/picklist-setup-view.model';
import { SystemSetupPayload } from '../models/system-setup-payload.model';
import { SystemViewModel } from '../models/system-view.model';
import { SeedSystemPayload } from '../models/seed-system-payload.model';
import { PricingViewModel } from '../models/pricing-view.model';
import { FittingDetailCustomer } from '../models/fitting-detail-customer';
import { ManufacturerViewModel } from '../models/manufacturer-view.model';
import { FlatSystemsView } from '../models/flat-systems-view.model';
import { TakeoffPartView } from '../models/takeoff-part-view.model';
import { CustomSizeData } from '../models/custom-size-data.model';
import { CreateJobItemModel } from '../models/job-item.model';
import { CreateCustomBDItemModel } from '../models/customer-building-data-item.model';

@Injectable({
  providedIn: 'root'
})
export class PicklistService {
  // devnote: need behavior subject so we can intialize it which allows
  // first time call from app to get that first value
  private _systemsToUpdate: BehaviorSubject<SystemViewModel[]> = new BehaviorSubject(null);
  systemsToUpdate$ = this._systemsToUpdate.asObservable();

  private _allPicklistsToUpdate: BehaviorSubject<PickListViewModel[]> = new BehaviorSubject(null);
  allPicklistsToUpdate$ = this._allPicklistsToUpdate.asObservable();

  private _picklistToUpdate: BehaviorSubject<PickListViewModel> = new BehaviorSubject(null);
  picklistToUpdate$ = this._picklistToUpdate.asObservable();

  private _picklistToDelete: BehaviorSubject<PickListViewModel> = new BehaviorSubject(null);
  picklistToDelete$ = this._picklistToDelete.asObservable();

  private _picklistNameUnique: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistNameUnique$ = this._picklistNameUnique.asObservable();

  private _partUnique: BehaviorSubject<boolean> = new BehaviorSubject(null);
  partUnique$ = this._partUnique.asObservable();

  private _partsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  partsReordered$ = this._partsReordered.asObservable();

  private _partCurdInProgress: BehaviorSubject<boolean> = new BehaviorSubject(false);
  partCurdInProgress$ = this._partCurdInProgress.asObservable();

  private _picklistsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsReordered$ = this._picklistsReordered.asObservable();

  private _systemsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  systemsReordered$ = this._systemsReordered.asObservable();

  private _picklistDeleted: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistDeleted$ = this._picklistDeleted.asObservable();

  private _picklistsPublished: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsPublished$ = this._picklistsPublished.asObservable();

  private _picklistsRevertChanges: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsRevertChanges$ = this._picklistsRevertChanges.asObservable();

  constructor(
    @Inject(PicklistDataAccessConfig) public config: PicklistDataAccessConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private licenseFacade: LicenseFacade
  ) {}

  updateSystems(systems: SystemViewModel[]) {
    this._systemsToUpdate.next(systems);
  }

  updateAllPicklists(picklists: PickListViewModel[]) {
    this._allPicklistsToUpdate.next(picklists);
  }

  updatePicklist(picklist: PickListViewModel) {
    this._picklistToUpdate.next(picklist);
  }

  deletePicklist(picklist: PickListViewModel) {
    this._picklistToDelete.next(picklist);
  }

  setPicklistNameIsUnique(isUnique: boolean) {
    this._picklistNameUnique.next(isUnique);
  }

  setPartsIsReordered(isReordered: boolean) {
    this._partsReordered.next(isReordered);
  }

  setPartCurdProgress(isLoading: boolean) {
    this._partCurdInProgress.next(isLoading);
  }

  setPicklistsIsReordered(isReordered: boolean) {
    this._picklistsReordered.next(isReordered);
  }

  setSystemsIsReordered(isReordered: boolean) {
    this._systemsReordered.next(isReordered);
  }

  setPicklistsIsPublished(isPublished: boolean) {
    this._picklistsPublished.next(isPublished);
  }

  setPicklistsIsDeleted(isDeleted: boolean) {
    this._picklistDeleted.next(isDeleted);
  }

  setPicklistsIsRevertChanges(isRevertChagnes: boolean) {
    this._picklistsRevertChanges.next(isRevertChagnes);
  }

  setPartIsUnique(isUnique: boolean) {
    this._partUnique.next(isUnique);
  }

  publishPicklists(discriminator: Discriminator): Observable<SeedSystemPayload> {
    return this.httpClient
      .get<SeedSystemPayload>(this.config.systemURI + '/publishseed/' + discriminator)
      .pipe(catchError(this.handleError('publishPicklists', null)));
  }

  discardDirtyPicklists(context: ContextSetting, discriminator: Discriminator): Observable<SeedSystemPayload> {
    return this.httpClient
      .get<SeedSystemPayload>(this.config.systemURI + '/discarddirty/' + context + '/' + discriminator)
      .pipe(catchError(this.handleError('discardDirtyPicklists', null)));
  }

  getFittingDetail(id: string): Observable<FittingDetail> {
    return this.httpClient
      .get<FittingDetail>(this.config.consumerURI + '/fittingentryid/' + id)
      .pipe(catchError(this.handleError('get fitting detail', null)));
  }

  getFittingPricing(id: string, key: number, size: string, estimateId: string): Observable<PricingViewModel> {
    //this only applies to building data; not luckins
    //delay is needed for behaviorsubjects based events to fire
    //full screen takeoff needs this fakePricing model
    const fakePricing: PricingViewModel = { fittingId: id, price: 0, labor: 0, itemSize: size, key: key };
    return of(fakePricing).pipe(delay(10));
  }

  getFittingDetailCustomer(id: string): Observable<FittingDetailCustomer> {
    return this.httpClient
      .get<FittingDetailCustomer>(this.config.consumerURI + '/fittingentryid/' + id)
      .pipe(catchError(this.handleError('get fitting detail customer', null)));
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
    return this.httpClient
      .get<SystemViewModel[]>(url)
      .pipe(catchError(this.handleError('get systems ' + context, null)));
  }

  getEstimateSystemSetup(industry?: DiscriminatorIndustry): Observable<SystemSetupViewModel[]> {
    industry = industry || DiscriminatorIndustry.Mechanical;
    return combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.licenseFacade.featureIndustrySetting$
    ]).pipe(
      take(1),
      map(([isUkLicense, isChLicense, industryFlag]) => {
        return [isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US, industryFlag];
      }),
      switchMap(([discriminator, industryFlag]) => {
        // Behind industry setting flag for backwards compatibility for estimates and systems w/no industry
        if (!industryFlag) {
          return this.httpClient
            .get<SystemSetupViewModel[]>(this.config.systemURI + '/systemsetup/' + discriminator)
            .pipe(catchError(this.handleError('get estimate system setup, context is tenant', null)));
        } else {
          return this.httpClient
            .get<SystemSetupViewModel[]>(
              this.config.systemURI + '/systemsetupindustry/' + discriminator + '/' + industry
            )
            .pipe(catchError(this.handleError('get estimate system setup, context is tenant', null)));
        }
      })
    );
  }

  getEstimateSystemSetupForEstimate(id: string, industry?: DiscriminatorIndustry): Observable<SystemSetupViewModel[]> {
    industry = industry || DiscriminatorIndustry.Mechanical;
    return combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.licenseFacade.featureIndustrySetting$
    ]).pipe(
      take(1),
      map(([isUkLicense, isChLicense, industryFlag]) => {
        return [isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US, industryFlag];
      }),
      switchMap(([discriminator, industryFlag]) => {
        // Behind industry setting flag for backwards compatibility for estimates and systems w/no industry
        if (!industryFlag) {
          return this.httpClient
            .get<SystemSetupViewModel[]>(this.config.systemURI + '/systemsetup/' + id + '/' + discriminator)
            .pipe(catchError(this.handleError('get estimate system setup, context is estimate', null)));
        } else {
          return this.httpClient
            .get<SystemSetupViewModel[]>(
              this.config.systemURI + '/systemsetupindustry/' + id + '/' + discriminator + '/' + industry
            )
            .pipe(catchError(this.handleError('get estimate system setup, context is estimate', null)));
        }
      })
    );
  }

  getEstimateTenantSetup(id: string, industry?: DiscriminatorIndustry): Observable<PickListSetupViewModel[]> {
    return combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUkLicense, isChLicense]) => {
        return isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US;
      }),
      switchMap(discriminator => {
        if (industry) {
          return this.httpClient
            .get<PickListSetupViewModel[]>(
              this.config.picklistURI + '/estimatelist/' + id + '/' + discriminator + '/' + industry
            )
            .pipe(catchError(this.handleError('get estimate tenant picklist setup, context is tenant', null)));
        } else {
          return this.httpClient
            .get<PickListSetupViewModel[]>(this.config.picklistURI + '/estimatelist/' + id + '/' + discriminator)
            .pipe(catchError(this.handleError('get estimate tenant picklist setup, context is tenant', null)));
        }
      })
    );
  }

  saveEstimateSystemSetup(systems: SystemSetupPayload): Observable<SystemSetupViewModel[]> {
    return combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUkLicense, isChLicense]) => {
        systems.discriminator = isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US;
      }),
      switchMap(_ => {
        return this.httpClient
          .post<SystemSetupPayload>(this.config.systemURI + '/systemsetup', systems)
          .pipe(catchError(this.handleError('save estimate systems setup', null)));
      })
    );
  }

  getManufacturers(): Observable<ManufacturerViewModel[]> {
    return this.httpClient
      .get<ManufacturerViewModel[]>(this.config.consumerURI + '/listallbdmanufacturer')
      .pipe(catchError(this.handleError('get manufacturer list', null)));
  }

  getSeedPicklists(): Observable<PickListViewModel[]> {
    return this.httpClient
      .get<PickListViewModel[]>(this.config.picklistURI + '/seed')
      .pipe(catchError(this.handleError('get seed picklists', null)));
  }

  saveSeedSystems(systems: SystemViewModel[]): Observable<SystemViewModel[]> {
    return this.httpClient
      .post<SystemViewModel[]>(this.config.systemURI, systems)
      .pipe(catchError(this.handleError('save seeed systems', null)));
  }

  saveSeedPicklists(picklists: PickListViewModel[]): Observable<PickListViewModel[]> {
    return this.httpClient
      .post<PickListViewModel[]>(this.config.picklistURI + '/seed', picklists)
      .pipe(catchError(this.handleError('save seeed picklists', null)));
  }

  addCustomsize(payload: CustomSizeData): Observable<string[]> {
    return this.httpClient
      .post<string[]>(this.config.picklistURI + '/addcustomsize', payload)
      .pipe(catchError(this.handleError('add custom size', null)));
  }

  getFlatSystems(selectedId: string): Observable<FlatSystemsView[]> {
    return combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUkLicense, isChLicense]) => {
        return isUkLicense ? Discriminator.UK : isChLicense ? Discriminator.CH : Discriminator.US;
      }),
      switchMap(discriminator =>
        this.httpClient
          .get<FlatSystemsView[]>(this.config.systemURI + '/listflattenedsystems/' + selectedId + '/' + discriminator)
          .pipe(catchError(this.handleError('get flat systems', null)))
      )
    );
  }

  getPicklistParts(takeoffPicklistId: string): Observable<TakeoffPartView[]> {
    return this.httpClient
      .get<TakeoffPartView[]>(this.config.picklistURI + '/listpicklistparts/' + takeoffPicklistId)
      .pipe(catchError(this.handleError('get picklist parts', null)));
  }

  addCustomItem(customItem: CreateJobItemModel): Observable<string> {
    return this.httpClient
      .post<string>(this.config.picklistURI + '/addjobitem/', customItem, {
        responseType: 'text' as 'json'
      })
      .pipe(catchError(this.handleError('add custom item', null)));
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    const payload: CreateCustomBDItemModel = {
      fittingEntryID: fittingId,
      estimateId: estimateId,
      picklistId: picklistId
    };
    return this.httpClient
      .post<string>(this.config.picklistURI + '/addcustombditem/', payload, {
        responseType: 'text' as 'json'
      })
      .pipe(catchError(this.handleError('add buildingdata item', null)));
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
