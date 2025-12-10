import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AIDetectionStatus,
  AiScheduleItem,
  Count,
  Match,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatch,
  SearchResult,
  SearchTemplate,
  SubSearchPatch,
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

  /**
   * @returns updated search
   */
  patchSearch(searchId: string, patch: SearchPatch) {
    return this.httpClient.patch<SearchResult>(`${this.patternBaseUri}/pattern/${searchId}`, patch);
  }

  /**
   * @returns updated sub-search
   */
  patchSubSearch(searchId: string, subSearchId: string, patch: SubSearchPatch) {
    return this.httpClient.patch<SearchResult>(`${this.patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`, patch);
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

  runAIForSelectedDrawingsV2(
    estimateId: string,
   drawings: { pngDrawingUrl: string; pdfDrawingUrl: string, categories: string[], scheduleItems: AiScheduleItem[] }[]
  ): Observable<{ data: boolean }> {
    const body = {
      estimateId,
      drawings,
    };

    return this.httpClient.post<{ data: boolean }>(`${this.patternBaseUri}/v2/pattern/ai/start`, body);
  }


  loadDoneAIDetectionsForEstimate(estimateId: string): Observable<{ data: AIDetectionStatus[] }> {
    return this.httpClient.get<{ data: AIDetectionStatus[] }>(`${this.patternBaseUri}/pattern/ai/status/${estimateId}`);
  }
}
