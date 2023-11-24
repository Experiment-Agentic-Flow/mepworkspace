import { HttpClient } from '@angular/common/http';
import { ContentListItemsResponse } from '@hcworkspace/shared/content/list-management/model';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export class LoadQueryBuilder {
  isValid = false;

  constructor(
    private baseURI: string,
    private loadEndpoint: string,
    private resourceId: string,
    private httpClient: HttpClient
  ) {
    this.baseURI = baseURI;
    this.resourceId = resourceId;
    this.loadEndpoint = loadEndpoint;
    this.isValid = !!baseURI && !!resourceId && !!loadEndpoint;
  }

  execute() {
    const queryURL = `${this.baseURI}/${this.resourceId}/${this.loadEndpoint}`;

    return this.isValid
      ? this.httpClient
          .get(queryURL)
          .pipe(
            map((response: ContentListItemsResponse | any) => {
              if (response.data && response.totalCount) {
                return { data: response.data, totalCount: response.totalCount };
              } else {
                return { data: [], totalCount: 0 };
              }
            }),
            catchError(() => of({ data: [], totalCount: 0 }))
          )
          .toPromise()
      : Promise.resolve({ data: [], totalCount: 0 });
  }
}
