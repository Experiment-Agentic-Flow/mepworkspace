import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PostEstimateResponse } from '../../../src/app/profit-ai/models/post-estimate-response';

@Injectable({
  providedIn: 'root'
})
export class MockProfitEstimationService {

  constructor() { }

  public postEstimate(): Observable<PostEstimateResponse> {
    return of(new PostEstimateResponse());
  }

  public postProfitProfile(): Observable<string> {
    return of('abcdefg');
  }
}
