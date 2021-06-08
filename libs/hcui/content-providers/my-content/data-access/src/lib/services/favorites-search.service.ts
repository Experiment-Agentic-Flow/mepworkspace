import { Injectable, Inject } from '@angular/core';
import { Observable} from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class FavoritesSearchService {
  
  constructor(
    private config: MyContentDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  loadFavoriteLists(): Observable<FavoriteViewModel[]> {
    return this.httpClient.get<FavoriteViewModel[]>(this.config.favoriteURI);
  }

}
