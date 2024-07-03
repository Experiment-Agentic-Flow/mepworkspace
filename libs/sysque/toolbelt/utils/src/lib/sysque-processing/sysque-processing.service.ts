/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProcessingService {

  private initializeProcessingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public initializeProcessing$: Observable<boolean> = this.initializeProcessingSubject.asObservable();

  public setInitializeProcessing(value: boolean): void {
    this.initializeProcessingSubject.next(value);    
  }

  public getInitializeProcessing(): boolean {
    return this.initializeProcessingSubject.getValue();
  }

  private processingWorksharingNoAccessSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public processingWorksharingNoAccess$: Observable<boolean> = this.processingWorksharingNoAccessSubject.asObservable();

  public setProcessingWorksharingNoAccess(value: boolean): void {
    this.processingWorksharingNoAccessSubject.next(value);    
  }

  public getProcessingWorksharingNoAccess(): boolean {
    return this.processingWorksharingNoAccessSubject.getValue();
  }

  private processingNoActiveDocumentSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public processingNoActiveDocument$: Observable<boolean> = this.processingNoActiveDocumentSubject.asObservable();

  public setProcessingNoActiveDocument(value: boolean): void {
    this.processingNoActiveDocumentSubject.next(value);    
  }

  public getProcessingNoActiveDocument(): boolean {
    return this.processingNoActiveDocumentSubject.getValue();
  }

  private processingCableTrayFittingsSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  public processingCableTrayFittings$: Observable<number> = this.processingCableTrayFittingsSubject.asObservable();

  public setProcessingCableTrayFittings(value: number): void {
    this.processingCableTrayFittingsSubject.next(value);    
  }

  public getProcessingCableTrayFittings(): number {
    return this.processingCableTrayFittingsSubject.getValue();
  }

  private processingCableTraysSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  public processingCableTrays$: Observable<number> = this.processingCableTraysSubject.asObservable();

  public setProcessingCableTrays(value: number): void {
    this.processingCableTraysSubject.next(value);    
  }

  public getProcessingCableTrays(): number {
    return this.processingCableTraysSubject.getValue();
  }
}