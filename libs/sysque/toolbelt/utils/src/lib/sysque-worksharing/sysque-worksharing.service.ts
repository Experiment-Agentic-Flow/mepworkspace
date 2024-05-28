import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorksharingService {
  constructor(public messageHandler: DotNetRequestMessageService) {}

  private worksharingSyncNecessarySubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public worksharingSyncNecessary$: Observable<boolean> = this.worksharingSyncNecessarySubject.asObservable();

  public setWorksharingSyncNecessary(value: boolean): void {
    this.worksharingSyncNecessarySubject.next(value);    
  }

  private worksharingInProgressSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public worksharingInProgress$: Observable<boolean> = this.worksharingInProgressSubject.asObservable();

  public setWorksharingInProgress(value: boolean): void {
    this.worksharingInProgressSubject.next(value);    
  }

  private defaultTypeNotFoundForDuplicateSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public defaultTypeNotFoundForDuplicate$: Observable<boolean> = this.defaultTypeNotFoundForDuplicateSubject.asObservable();

  public setDefaultTypeNotFoundForDuplicate(value: boolean): void {
    this.worksharingInProgressSubject.next(value);    
  }
}
