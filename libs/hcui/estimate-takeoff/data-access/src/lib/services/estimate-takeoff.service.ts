import { Inject, Injectable } from '@angular/core';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffService {
  constructor(@Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig) {}

  getTakeoffServiceUrl(drawingId: string): string {
    return `${this.env.estimateItemURI}/takeoffs/${drawingId}`;
  }
}
