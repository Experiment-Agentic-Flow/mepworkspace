import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of, EMPTY, throwError, Subject, combineLatest } from 'rxjs';
import { switchMap, catchError, take, filter, tap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { GridColumn } from '../models/grid-column.model';
import { DataFilter } from '../models/data-filter.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { TicksheetService } from '@hcworkspace/persist';
import { LuckinsSearchService, LuckinsFittingViewModel, LuckinsSearchResultsViewModel, LuckinsDataFilter, LuckinsItemPriceViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { TopazSearchService, TopazFiqlQueryService, FiqlComparison} from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private contentDataStateService: StateService,
    private logsFacade: LogsFacade,
    private topazSearchService: TopazSearchService,
    private topazFiqlQueryService: TopazFiqlQueryService,
    private estimatesFacade: EstimatesFacade
  ) {}

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch$ = this.itemToSearch.asObservable();

  private jobItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  jobItemStatus$ = this.jobItemSource.asObservable();

  private searchItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  searchItemStatus$ = this.searchItemSource.asObservable();

  private fittingIdSource: Subject<string> = new Subject();
  fittingId$ = this.fittingIdSource.asObservable().pipe(filter(id => !!id));

  private showItemDetailsSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  showItemDetails$ = this.showItemDetailsSource.asObservable();

  private showNoDetailsPlaceholder: BehaviorSubject<boolean> = new BehaviorSubject(false);
  showNoItemDetails$ = this.showNoDetailsPlaceholder.asObservable();

  private showDetailsSpinnerSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  showDetailsSpinner$ = this.showDetailsSpinnerSource.asObservable();

  private showGridSpinnerSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  showGridSpinner$ = this.showGridSpinnerSource.asObservable();

  private noDataGridTextSource: BehaviorSubject<string> = new BehaviorSubject('');
  noDataGridText$ = this.noDataGridTextSource.asObservable();

  private tsiItemCodeSource: Subject<string> = new Subject();
  tsiItemCode$ = this.tsiItemCodeSource.asObservable().pipe(filter(id => !!id));

  private errorSource: BehaviorSubject<any> = new BehaviorSubject(null);
  error$ = this.errorSource.asObservable();

  private isSearching: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isSearchingStatus$ = this.isSearching.asObservable();

  private isPageResetOnSearch: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isPageResetOnSearch$ = this.isPageResetOnSearch.asObservable();

  setIsSearchingStatus(status: boolean) {
    this.isSearching.next(status);
  }

  setError(error: any) {
    this.errorSource.next(error);
  }

  searchItemProvided(item: string) {
    this.itemToSearch.next(item);
  }

  setJobItemStatus(status: boolean) {
    this.jobItemSource.next(status);
  }

  setSearchItemStatus(status: boolean) {
    this.searchItemSource.next(status);
  }

  setItemEntryId(id: string) {
    combineLatest([this.contentDataStateService.isEUContent$, this.estimatesFacade.selectedEstimates$]).pipe(
      take(1))
      .subscribe(([isEUContent, estimate]) => {
      if (isEUContent || estimate.industry === DiscriminatorIndustry.Electrical) {
        this.tsiItemCodeSource.next(id);
      } 
      else {
        this.fittingIdSource.next(id);
      }
    }, catchError(error => this.handleError('setItemEntryId', error)));
  }

  showNoItemDetails(status: boolean) {
    this.showNoDetailsPlaceholder.next(status);
  }

  showItemDetails(status: boolean) {
    this.showItemDetailsSource.next(status);
  }

  showDetailsSpinner(status: boolean) {
    this.showDetailsSpinnerSource.next(status);
  }

  showGridSpinner(status: boolean) {
    this.showGridSpinnerSource.next(status);
  }

  setNoDataGridText(text: string) {
    this.noDataGridTextSource.next(text);
  }

  resetPageOnSearch(status: boolean) {
    this.isPageResetOnSearch.next(status);
  }

  getItemDetails(itemId: string): Observable<any> {
    return combineLatest([this.contentDataStateService.isEUContent$, this.estimatesFacade.selectedEstimates$]).pipe(
      take(1),
      switchMap(([isEUContent, estimate]) => {
        if (isEUContent) {
          return this.luckinsSearchService.getItemDetails(itemId);
        } 
        else if (estimate.industry === DiscriminatorIndustry.Electrical){
          return this.topazSearchService.getItemDetails(itemId);
        }
        else {
          return EMPTY;
        }
      }),
      catchError(error => this.handleError('get Item Details', error))
    );
  }

  setFittingEntryId(id: string) {
    this.fittingIdSource.next(id);
  }

  getContentData(searchTerm: DataFilter): Observable<SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]> {
    return this.contentDataStateService.isEUContent$.pipe(
      switchMap(isEUContent => {
        if (isEUContent) {
          const luckinsDataFilter: LuckinsDataFilter = searchTerm;
          return this.luckinsSearchService.search(luckinsDataFilter);
        } else {
          const fittingDataFilter: FittingDataFilter = {
            searchWords: searchTerm.searchWords,
            startRecordIndex: 0,
            recordCount: 1000,
            unitsOriginID: searchTerm.unitsOriginID,
            manufacturerID: searchTerm.manufacturerID,
            productDisciplineID: 2
          };

          if (searchTerm.industry === DiscriminatorIndustry.Electrical){
            if (fittingDataFilter.searchWords.trim().length > 0){
              fittingDataFilter.searchWords = this.topazFiqlQueryService.getTopazSearchString(FiqlComparison.textSearchAnd, fittingDataFilter.searchWords);
              const returnedData =  this.topazSearchService.search(fittingDataFilter);
              return returnedData;
            }
            else{
              return of([]);
            }
          }
          else{
            return  this.ticksheetService.getContentData(fittingDataFilter);
          }
        }
      }),
      catchError(error => this.handleError('get ContentData', error))
    );
  }

  getGridColumns(): Observable<GridColumn[]> {
    return this.contentDataStateService.isEUContent$.pipe(
      switchMap(isEUContent => {
        if (isEUContent) {
          return this.luckinsSearchService.getColumns();
        } else {
          return this.ticksheetService.getColumns();
        }
      }),
      catchError(error => this.handleError('get GridColumns', error))
    );
  }

  getDataSourceItems(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.contentDataStateService.isEUContent$.pipe(
      switchMap(isEUContent => {
        if (isEUContent) {
          return this.luckinsSearchService.lookupItems(items);
        } else {
          return EMPTY;
        }
      }),
      catchError(error => this.handleError('get DataSourceItems', error))
    );
  }

  fetchDataPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.contentDataStateService.isEUContent$.pipe(
      take(1),
      switchMap(isEUContent => {
        if (isEUContent) {
          return this.luckinsSearchService.getItemPrice(itemId);
        } else {
          return EMPTY;
        }
      }),
      catchError(error => this.handleError('get fetchDataPrice', error))
    );
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
