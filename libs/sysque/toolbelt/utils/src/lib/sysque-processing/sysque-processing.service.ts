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
  private processingWorksharingNoAccessSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private processingNoActiveDocumentSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private processingCableTrayFittingsSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  private processingCableTraysSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  private selectionMismatchCodeCheckingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  public initializeProcessing$: Observable<boolean> = this.initializeProcessingSubject.asObservable();
  public processingWorksharingNoAccess$: Observable<boolean> = this.processingWorksharingNoAccessSubject.asObservable();
  public processingNoActiveDocument$: Observable<boolean> = this.processingNoActiveDocumentSubject.asObservable();
  public processingCableTrayFittings$: Observable<number> = this.processingCableTrayFittingsSubject.asObservable();
  public processingCableTrays$: Observable<number> = this.processingCableTraysSubject.asObservable();
  public selectionMismatchCodeChecking$: Observable<boolean> = this.selectionMismatchCodeCheckingSubject.asObservable();

  public setInitializeProcessing(value: boolean): void {
    this.initializeProcessingSubject.next(value);    
  }

  public getInitializeProcessing(): boolean {
    return this.initializeProcessingSubject.getValue();
  }

  public setProcessingWorksharingNoAccess(value: boolean): void {
    this.processingWorksharingNoAccessSubject.next(value);    
  }

  public getProcessingWorksharingNoAccess(): boolean {
    return this.processingWorksharingNoAccessSubject.getValue();
  }

  public setProcessingNoActiveDocument(value: boolean): void {
    this.processingNoActiveDocumentSubject.next(value);    
  }

  public getProcessingNoActiveDocument(): boolean {
    return this.processingNoActiveDocumentSubject.getValue();
  }

  public setProcessingCableTrayFittings(value: number): void {
    this.processingCableTrayFittingsSubject.next(value);    
  }

  public getProcessingCableTrayFittings(): number {
    return this.processingCableTrayFittingsSubject.getValue();
  }

  public setProcessingCableTrays(value: number): void {
    this.processingCableTraysSubject.next(value);    
  }

  public getProcessingCableTrays(): number {
    return this.processingCableTraysSubject.getValue();
  }

  public setSelectionMismatchCodeChecking(value: boolean): void {
    this.selectionMismatchCodeCheckingSubject.next(value);    
  }

  public getSelectionMismatchCodeChecking(): boolean {
    return this.selectionMismatchCodeCheckingSubject.getValue();
  }
}