import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Estimate } from '../components/estimate/spreadsheet/data/Estimate';

@Injectable({
  providedIn: 'root'
})

// Temporary service: Share estimate to WBS module
export class SharedEstimateService {
  private estimate: BehaviorSubject<Estimate> = new BehaviorSubject(undefined);
  sharedEstimate$ = this.estimate.asObservable();

  constructor() {}

  setEstimate(estimate: Estimate) {
    this.estimate.next(estimate);
  }
}
