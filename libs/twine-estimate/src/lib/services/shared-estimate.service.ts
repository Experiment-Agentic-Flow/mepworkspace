import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Estimate } from '../components/estimate/spreadsheet/data/Estimate';
import { MEPEstimateDto } from '@hcworkspace/twine-persist';

@Injectable({
  providedIn: 'root'
})

// Temporary service: Share estimate to WBS module
export class SharedEstimateService {
  private estimate: BehaviorSubject<Estimate> = new BehaviorSubject(undefined);
  sharedEstimate$ = this.estimate.asObservable();

  private mepEstimate: BehaviorSubject<MEPEstimateDto> = new BehaviorSubject(undefined);
  mepEstimate$ = this.mepEstimate.asObservable();

  constructor() {}

  setEstimate(estimate: Estimate) {
    this.estimate.next(estimate);
  }

  setMepEstimate(mepEstimate: MEPEstimateDto) {
    this.mepEstimate.next(mepEstimate);
  }
}
