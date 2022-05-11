import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { Estimate } from '@hcworkspace/ecui/estimates/feature';
import { MEPEstimateDto } from '@hcworkspace/ecui/estimates/data-access';

@Injectable({
  providedIn: 'root'
})

// Temporary service: Share estimate to WBS module
export class SharedEstimateService {
  private estimate: BehaviorSubject<Estimate> = new BehaviorSubject(undefined);
  sharedEstimate$ = this.estimate.asObservable();

  private mepEstimate: BehaviorSubject<MEPEstimateDto> = new BehaviorSubject(undefined);
  mepEstimate$ = this.mepEstimate.asObservable();
  
  // For some reason, BehaviorSubject doesn't fire sometimes, so use Subject instead
  mepEstimates$ = new Subject<MEPEstimateDto[]>();

  private selectedEstimateId: BehaviorSubject<string> = new BehaviorSubject(undefined);
  selectedEstimateId$ = this.selectedEstimateId.asObservable();

  private mepEstimateName: BehaviorSubject<{id: string, name: string}> = new BehaviorSubject(undefined);
  mepEstimateName$ = this.mepEstimateName.asObservable();

  setEstimate(estimate: Estimate) {
    this.estimate.next(estimate);
  }

  setMepEstimate(mepEstimate: MEPEstimateDto) {
    this.mepEstimate.next(mepEstimate);
  }
  
  setMepEstimates(dtos: MEPEstimateDto[]) {
    this.mepEstimates$.next(dtos);
  }

  selectEstimate(id: string) {
    this.selectedEstimateId.next(id);
  }

  updateEstimateName(id: string, name: string) {
    this.mepEstimateName.next({id, name});
  }
}
