import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MockPublicService {

  public readonly showManufacturerFeature$: Observable<boolean>;
  public readonly showDistributorFeature$: Observable<boolean>;
  public readonly showContractorFeature$: Observable<boolean>;

  private readonly subjectShowManufacturerFeature = new BehaviorSubject<boolean>(false);
  private readonly subjectShowDistributorFeature = new BehaviorSubject<boolean>(false);
  private readonly subjectShowContractorFeature = new BehaviorSubject<boolean>(false);

  constructor() {
    this.showManufacturerFeature$ = this.subjectShowManufacturerFeature.asObservable();
    this.showContractorFeature$ = this.subjectShowContractorFeature.asObservable();
    this.showDistributorFeature$ = this.subjectShowDistributorFeature.asObservable();
  }

  public get showManufacturerFeature(): boolean {
    return this.subjectShowManufacturerFeature.getValue();
  }

  public get showDistributorFeature(): boolean {
    return this.subjectShowDistributorFeature.getValue();
  }

  public get showContractorFeature(): boolean {
    return this.subjectShowContractorFeature.getValue();
  }

  public setShowManufacturerFeature(showFlag: boolean) {
    this.subjectShowManufacturerFeature.next(showFlag);
  }

  public setShowDistributorFeature(showFlag: boolean) {
    this.subjectShowDistributorFeature.next(showFlag);
  }

  public setShowContractorFeature(showFlag: boolean) {
    this.subjectShowContractorFeature.next(showFlag);
  }
}
