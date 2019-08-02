import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { Injectable} from '@angular/core';
import { FittingDataFilter, SearchResultsViewModel, EstimatesFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { HttpClientService } from '../handler/httpclientservice';
import { flatMap } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class LuckinscallsService {

  constructor( private httpClient: HttpClientService,
  private estimatesFacade: EstimatesFacade) { }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(uom => {
        return this.httpClient.post<SearchResultsViewModel[]>('https://dev-services.trimbleplatform.ninja/luckinsservice' + '/consumer', searchTerm);
      })
    );
  }
}
