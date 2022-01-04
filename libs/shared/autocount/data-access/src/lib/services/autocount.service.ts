import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Count, SearchResult, SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { throwError } from 'rxjs';
import { AutocountConfig } from '../config/autocount.config';

@Injectable({
  providedIn: 'root',
})
export class AutocountService {
  constructor(@Inject(AutocountConfig) private config: AutocountConfig, private httpClient: HttpClient) {}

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
      delta: 50,
      points: template.points,
      name: template.name,
      styleId: template.styleId,
    };

    if (data.height < 0 || data.width < 0) {
      return throwError('Error invalid template height or width');
    }

    return this.httpClient.post(`${this.config.autocountURI}/pattern`, data);
  }

  getPatternResults(url: string) {
    return this.httpClient.post<{ data: SearchResult[] }>(`${this.config.autocountURI}/pattern/list`, {
      url: btoa(url),
    });
  }

  deletePatternSearchResult(id: string) {
    return this.httpClient.delete(`${this.config.autocountURI}/pattern/` + id, {
      headers: { 'No-Toast-On-Error': 'true' },
    });
  }

  deletePatternMatchResult(id: string, matchClassnames: string[]) {
    return this.httpClient.post(`${this.config.autocountURI}/pattern/matches/` + id, matchClassnames);
  }

  getUpdatedCounts(url: string, height: number, counts: Count[]) {
    //check if can use match or shoud create a model with centerX, centerY, height and width
    const countRequest = {
      url,
      counts,
      options: {
        // visual representation on the canvas and Cartesian coordindate plane are not the same
        // image is further left than it looks on the canvas
        offsetX: 10,
        // image is further up that it looks on the canvas
        offsetY: 10 + height,
        flipX: false,
        flipY: true,
      },
    };
    return this.httpClient.post<{ data: SearchResult[] }>(`${this.config.autocountURI}/count/list`, countRequest);
  }
}
