import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PublicService {

  public readonly showManufacturerFeature$: Observable<boolean>;
  public readonly showContractorFeature$: Observable<boolean>;

  private readonly subjectShowManufacturerFeature = new BehaviorSubject<boolean>(false);
  private readonly subjectShowContractorFeature = new BehaviorSubject<boolean>(false);

  constructor() {
    this.showManufacturerFeature$ = this.subjectShowManufacturerFeature.asObservable();
    this.showContractorFeature$ = this.subjectShowContractorFeature.asObservable();
  }

  public get showManufacturerFeature(): boolean {
    return this.subjectShowManufacturerFeature.getValue();
  }

  public get showContractorFeature(): boolean {
    return this.subjectShowContractorFeature.getValue();
  }

  public setShowManufacturerFeature(showFlag: boolean) {
    this.subjectShowManufacturerFeature.next(showFlag);
  }

  public setShowContractorFeature(showFlag: boolean) {
    this.subjectShowContractorFeature.next(showFlag);
  }
}
