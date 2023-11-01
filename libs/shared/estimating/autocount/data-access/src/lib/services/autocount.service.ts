import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  Count,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatchOption,
  SearchResult,
  SearchTemplate,
  UpdateSubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
import { throwError } from 'rxjs';
import { PatternConfig } from '../config/pattern.config';

@Injectable({
  providedIn: 'root',
})
export class AutocountService {
  constructor(@Inject(PatternConfig) private config: PatternConfig, private httpClient: HttpClient) {}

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
      return throwError('Error invalid template height or width');
    }

    return this.httpClient.post(`${this.config.patternURI}/pattern`, data);
  }

  getPatternResults(url: string) {
    return this.httpClient.post<{ data: SearchResult[] }>(`${this.config.patternURI}/pattern/list`, {
      url: btoa(url),
    });
  }

  deletePatternSearchResult(id: string) {
    return this.httpClient.delete(`${this.config.patternURI}/pattern/` + id);
  }

  deletePatternSubSearchResult(searchId: string, subSearchId: string) {
    return this.httpClient.delete(`${this.config.patternURI}/pattern/${searchId}/sub/${subSearchId}`);
  }

  deletePatternMatchResult(id: string, matchClassnames: string[]) {
    return this.httpClient.post(`${this.config.patternURI}/pattern/matches/` + id, matchClassnames);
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
      `${this.config.patternURI}/count/list`,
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

    return this.httpClient.post(`${this.config.patternURI}/pattern/repeat`, requestData);
  }

  patchSearch(searchId: string, searchPatchOptions: SearchPatchOption[]) {
    const patchRequest = {
      searchPatch: searchPatchOptions,
    };

    return this.httpClient.patch(`${this.config.patternURI}/pattern/${searchId}`, patchRequest);
  }

  updateSubSearch(subSearchModel: UpdateSubSearchModel) {
    const requestData = {
      layerId: subSearchModel.layerId,
      styleId: subSearchModel.styleId,
    };

    return this.httpClient.post(
      `${this.config.patternURI}/pattern/${subSearchModel.searchId}/sub/${subSearchModel.subSearchId}`,
      requestData
    );
  }
}
