import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AIDetectionStatus,
  Count,
  Match,
  PatternSymbolCategory,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatch,
  SearchResult,
  SearchTemplate,
  SubSearchPatch,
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

  createPatternSearch(template: SearchTemplate, isV2: boolean) {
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

    if (isV2) {
      return this.httpClient.post(`${this.patternBaseUri}/v2/pattern`, data);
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

  runAIForSelectedDrawingsV2(request: RunAiForDrawingsRequest): Observable<{ data: boolean }> {
    return this.httpClient.post<{ data: boolean }>(`${this.patternBaseUri}/pattern/ai/start`, request);
  }

  loadAiDetectionsForEstimate(estimateId: string) {
    return this.httpClient.get<{ data: AIDetectionStatus }>(
      `${this.patternBaseUri}/pattern/ai/status?estimateId=${estimateId}`
    );
  }
}

export interface RunAiForDrawingsRequest {
  estimateId: string;
  categories: PatternSymbolCategory[];
  scheduleItems: {
    key: string;
    category: PatternSymbolCategory;
  }[];
  drawings: {
    drawingUrl: string;
    pdfDrawingUrl: string;
  }[];
  /**
   * * version 2: SAM-based / Trimble+company symbol library detection
   * * otherwise: Sahi-based / Trimble library detection
   */
  modelVersion: number;
}
