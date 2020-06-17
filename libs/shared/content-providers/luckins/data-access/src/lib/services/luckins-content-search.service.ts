import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';

@Injectable({ providedIn: 'root' })
export class LuckinsContentSearchService {
  constructor(private luckinsSearchService: LuckinsSearchService) {}

  search(searchParams: SearchParams): Observable<any[]> {
    return this.luckinsSearchService.getContentData({ searchWords: searchParams.searchTerm });
  }
}
