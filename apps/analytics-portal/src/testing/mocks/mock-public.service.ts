import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MockPublicService {

  public readonly showManufacturerFeature$: Observable<boolean>;
  public readonly showDistributorFeature$: Observable<boolean>;

  private readonly subjectShowManufacturerFeature = new BehaviorSubject<boolean>(false);
  private readonly subjectShowDistributorFeature = new BehaviorSubject<boolean>(false);

  constructor() {
    this.showManufacturerFeature$ = this.subjectShowManufacturerFeature.asObservable();
    this.showDistributorFeature$ = this.subjectShowDistributorFeature.asObservable();
  }

  public get showManufacturerFeature(): boolean {
    return this.subjectShowManufacturerFeature.getValue();
  }

  public get showDistributorFeature(): boolean {
    return this.subjectShowDistributorFeature.getValue();
  }

  public setShowManufacturerFeature(showFlag: boolean) {
    this.subjectShowManufacturerFeature.next(showFlag);
  }

  public setShowDistributorFeature(showFlag: boolean) {
    this.subjectShowDistributorFeature.next(showFlag);
  }

}
