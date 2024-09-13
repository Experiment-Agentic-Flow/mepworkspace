import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AIDetectionStatus,
  Count,
  Match,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatchOption,
  SearchResult,
  SearchTemplate,
  UpdateSubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable, of, throwError } from 'rxjs';

export interface AddMatchesRequest {
  matchesToAdd: Match[];
}

@Injectable({
  providedIn: 'root',
})
export class AutocountService {
  constructor(
    @Inject(PATTERN_BASE_URI) private patternBaseUri: string,
    private httpClient: HttpClient
  ) {}

  createPatternSearch(template: SearchTemplate) {
    const data = {
      searchId: template.searchId,
      centerx: template.x,
      centery: template.y,
      height: parseInt(`${template.height}`, 10),
      width: parseInt(`${template.width}`, 10),
      confidence: template.confidence,
      imageurl: template.url,
      rotations: template.rotations,
      delta: template.delta,
      points: template.points,
      name: template.name,
      styleId: template.styleId,
    };

    if (data.height < 0 || data.width < 0) {
      return throwError(() => 'Error invalid template height or width');
    }

    return this.httpClient.post(`${this.patternBaseUri}/pattern`, data);
  }

  getPatternResults(url: string): Observable<{ data: SearchResult[] }> {
    if (!url) {
      return of({ data: [] });
    }

    return this.httpClient.post<{ data: SearchResult[] }>(`${this.patternBaseUri}/pattern/list`, {
      url: btoa(url),
    });
  }

  deletePatternSearchResult(id: string) {
    return this.httpClient.delete(`${this.patternBaseUri}/pattern/${id}`);
  }

  deletePatternSubSearchResult(searchId: string, subSearchId: string) {
    return this.httpClient.delete(`${this.patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`);
  }

  deletePatternMatchResult(id: string, matchClassnames: string[]) {
    return this.httpClient.post(`${this.patternBaseUri}/pattern/matches/${id}`, matchClassnames);
  }

  /**
   * Adds matches to a search (primary or secondary search if the subSearchId is set).
   */
  addMatchesToSearch(searchId: string, request: AddMatchesRequest, subSearchId?: string) {
    if (subSearchId) {
      return this.httpClient.post(`${this.patternBaseUri}/pattern/${searchId}/sub/${subSearchId}/matches`, request);
    }

    return this.httpClient.post<{}>(`${this.patternBaseUri}/pattern/${searchId}/matches`, request);
  }

  getUpdatedCounts(url: string, counts: Count[]) {
    const countRequest = {
      url,
      counts,
      options: {
        offsetX: 0,
        offsetY: 0,
        flipX: false,
        flipY: false,
      },
    };
    return this.httpClient.post<{ data: SearchResult[]; status: 'success' | 'error'; message: string }>(
      `${this.patternBaseUri}/count/list`,
      countRequest
    );
  }

  repeatSearches(
    repeatSearchSources: RepeatSearchSource[],
    repeatSearchTargets: RepeatSearchTarget[],
    options?: RepeatSearchOptions
  ) {
    const requestData = {
      sources: repeatSearchSources,
      targets: repeatSearchTargets,
      options,
    };

    return this.httpClient.post(`${this.patternBaseUri}/pattern/repeat`, requestData);
  }

  patchSearch(searchId: string, searchPatchOptions: SearchPatchOption[]) {
    const patchRequest = {
      searchPatch: searchPatchOptions,
    };

    return this.httpClient.patch(`${this.patternBaseUri}/pattern/${searchId}`, patchRequest);
  }

  updateSubSearch(subSearchModel: UpdateSubSearchModel) {
    const requestData = {
      layerId: subSearchModel.layerId,
      styleId: subSearchModel.styleId,
    };

    return this.httpClient.post(
      `${this.patternBaseUri}/pattern/${subSearchModel.searchId}/sub/${subSearchModel.subSearchId}`,
      requestData
    );
  }

  runAIForSelectedDrawings(
    estimateId: string,
    drawings: { drawingUrl: string; categories: string[] }[]
  ): Observable<{ data: boolean }> {
    const body = {
      estimateId,
      drawings,
    };

    return this.httpClient.post<{ data: boolean }>(`${this.patternBaseUri}/pattern/ai/start`, body);
  }

  loadDoneAIDetectionsForEstimate(estimateId: string): Observable<{ data: AIDetectionStatus[] }> {
    return this.httpClient.get<{ data: AIDetectionStatus[] }>(`${this.patternBaseUri}/pattern/ai/status/${estimateId}`);
  }
}
