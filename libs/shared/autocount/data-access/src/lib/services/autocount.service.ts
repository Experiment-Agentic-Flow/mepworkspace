import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { AutocountConfig } from '../config/autocount.config';

@Injectable({
  providedIn: 'root',
})
export class AutocountService {
  constructor(@Inject(AutocountConfig) private config: AutocountConfig, private httpClient: HttpClient) {}

  createPatternSearch(template: Template) {
    const data = {
      searchId: template.searchId,
      centerx: template.x,
      centery: template.y,
      height: template.height,
      width: template.width,
      confidence: template.confidence,
      imageurl: template.url,
      rotations: template.rotations,
      delta: template.delta,
      points: template.points,
      name: template.name,
      styleId: template.styleId,
    };

    if (data.height < 0 || data.width < 0) {
      console.error('Error invalid template height or width');
      return;
    }

    return this.httpClient.post(`${this.config.autocountURI}/pattern`, data);
  }
}

interface Template {
  searchId?: string;
  x: number;
  y: number;
  height: number;
  width: number;
  confidence: number;
  url: string;
  rotations: number[];
  delta: number;
  points: { x: number; y: number }[];
  name: string;
  styleId: string;
}
