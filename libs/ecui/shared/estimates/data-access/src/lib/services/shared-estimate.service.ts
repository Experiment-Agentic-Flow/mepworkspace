import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';

// Temporary service: Share estimate to WBS module
@Injectable({
  providedIn: 'root',
})
export class SharedEstimateService {
  // Using getters makes it possible to use SharedEstimateService directly in UT w/o mocking it
  private estimate: BehaviorSubject<Estimate> = new BehaviorSubject(undefined);
  private _sharedEstimate$ = this.estimate.asObservable();
  get sharedEstimate$() {
    return this._sharedEstimate$;
  }

  // For some reason, BehaviorSubject doesn't fire sometimes, so use Subject instead
  // private _mepEstimates$ = new Subject<MEPEstimateDto[]>();
  // get mepEstimates$() { return this._mepEstimates$ }

  private selectedEstimateId: BehaviorSubject<string> = new BehaviorSubject(undefined);
  private _selectedEstimateId$ = this.selectedEstimateId.asObservable();
  get selectedEstimateId$() {
    return this._selectedEstimateId$;
  }

  private estimateName: BehaviorSubject<{ id: string; name: string }> = new BehaviorSubject(undefined);
  private _estimateName$ = this.estimateName.asObservable();
  get estimateName$() {
    return this._estimateName$;
  }

  setEstimate(estimate: Estimate) {
    this.estimate.next(estimate);
  }

  // setMepEstimates(dtos: MEPEstimateDto[]) {
  //   this.mepEstimates$.next(dtos);
  // }

  selectEstimate(id: string) {
    this.selectedEstimateId.next(id);
  }

  updateEstimateName(id: string, name: string) {
    this.estimateName.next({ id, name });
  }
}
