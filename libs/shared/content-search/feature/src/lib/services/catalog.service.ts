import { ContentSearchCatalog } from '../models/content-search-catalog';
import { Observable, ReplaySubject } from 'rxjs';
import { Injectable } from '@angular/core';
import { map, pairwise, withLatestFrom, tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private catalogsSubject = new ReplaySubject<ContentSearchCatalog[]>(2);

  contentCatalogs$: Observable<ContentSearchCatalog[]>;
  selectedCatalog$: Observable<ContentSearchCatalog>;
  private selectedCatalogSubject = new ReplaySubject<string>(1);

  constructor() { 
    this.contentCatalogs$ = this.catalogsSubject.asObservable().pipe(
      pairwise(),
      map(([prev, curr]) => prev.concat(curr)),
    );
    
    this.selectedCatalog$ = this.selectedCatalogSubject.asObservable().pipe(
      withLatestFrom(this.contentCatalogs$),
      map(([selectedCatalogId, catalogs]) => catalogs.find(c => c.id === selectedCatalogId)) 
    );

    this.catalogsSubject.next([])

  }

  addContentCatalog(contentCatalog: ContentSearchCatalog) {
    this.catalogsSubject.next([contentCatalog]);
  }

  selectContentCatalog(catalogId: string) {
    this.selectedCatalogSubject.next(catalogId);
  }
}
