import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorksharingService {
  private worksharingSyncNecessarySubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public worksharingSyncNecessary$: Observable<boolean> = this.worksharingSyncNecessarySubject.asObservable();

  private worksharingInProgressSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public worksharingInProgress$: Observable<boolean> = this.worksharingInProgressSubject.asObservable();

  private defaultTypeNotFoundForDuplicateSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public defaultTypeNotFoundForDuplicate$: Observable<boolean> = this.defaultTypeNotFoundForDuplicateSubject.asObservable();


  public setWorksharingSyncNecessary(value: boolean): void {
    this.worksharingSyncNecessarySubject.next(value);
  }

  public setWorksharingInProgress(value: boolean): void {
    this.worksharingInProgressSubject.next(value);
  }

  public setDefaultTypeNotFoundForDuplicate(value: boolean): void {
    this.worksharingInProgressSubject.next(value);
  }
}
