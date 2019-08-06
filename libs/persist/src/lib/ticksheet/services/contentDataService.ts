import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { SearchResultsViewModel } from '../models/searchView-model';
import { TicksheetService } from './ticksheet.service';
import { map, take } from 'rxjs/operators';
import { LicenseFacade } from '../../+state/license/license.facade';
import { LuckinsSearchService } from './luckinsSearch.service';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private licenseFacade: LicenseFacade
  ) {}

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    let isUkLicense = false;
    this.licenseFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(
      response => {
        isUkLicense = response;
      },
      err => {
        console.log(err);
      }
    );

    if (isUkLicense) {
      return this.luckinsSearchService.getContentData(searchTerm);
    } else {
      return this.ticksheetService.getContentData(searchTerm);
    }
  }
}
