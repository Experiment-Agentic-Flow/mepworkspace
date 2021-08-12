import { Injectable, Inject } from '@angular/core';
import { Observable} from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { ItemLibrarySearchResultsViewModel } from '../models/item-library-search-results-view.model';
import { FolderViewModel } from '../models/folder-view.model';


@Injectable({
  providedIn: 'root'
})
export class ItemLibrarySearchService {
  
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(MyContentDataAccessConfig) private config: MyContentDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  search(searchFilter: string, currentFolderId: string): Observable<ItemLibrarySearchResultsViewModel[]> {
    if (!searchFilter){
      //Set the searchfilter to "" if falsy
      searchFilter = "%20%20";
    }
    else
    {
      //escape characters to pass in url
      searchFilter = encodeURIComponent(searchFilter);
    }
    //Set the currentFolderId to "" if falsy
    currentFolderId = currentFolderId || "%20%20";

    const url = `${this.config.itemLibraryURI}/parts/${searchFilter}/${currentFolderId}`;
    return this.httpClient.get<ItemLibrarySearchResultsViewModel[]>(url);
  }

  getItemDetails(itemId: string): Observable<ItemLibrarySearchResultsViewModel> {
    const url = `${this.config.itemLibraryURI}/${itemId}`;
    return this.httpClient.get<ItemLibrarySearchResultsViewModel>(url,this.headers);
  }

  getChildFolders(parentId?: string): Observable<FolderViewModel[]> {
    const url = `${this.config.itemManagerFolderURI}/childfolders/${parentId ? parentId : ""}`;
    return this.httpClient.get<FolderViewModel[]>(url);
  }

}
