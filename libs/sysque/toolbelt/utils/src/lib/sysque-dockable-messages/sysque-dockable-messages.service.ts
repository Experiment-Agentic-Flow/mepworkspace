/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DockableMessagesService {

  private selectionMismatchCodeCheckingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private invalidSelectionSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private structureSelectionMissingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private selectionMismatchConduitsSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private specificationMissingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private selectionMismatchEquipmentSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private familyNotExistsSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private conduitSelectionNominalSizeSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private systemSelectionRequiredSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private fittingsOrStraightsSelectionRequiredSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private codeCheckingExceedingMaximumAngleSubject: BehaviorSubject<[boolean, number[]]> = new BehaviorSubject<[boolean, number[]]>([false,[0,0]]);
  private processingApplSystemDataSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  private updatingNominalSizeStatusSubject: BehaviorSubject<number[]> = new BehaviorSubject<number[]>([0, 0]);

  public selectionMismatchCodeChecking$: Observable<boolean> = this.selectionMismatchCodeCheckingSubject.asObservable();
  public invalidSelection$: Observable<boolean> = this.invalidSelectionSubject.asObservable();
  public structureSelectionMissing$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public selectionMismatchConduits$: Observable<boolean> = this.selectionMismatchConduitsSubject.asObservable();
  public specificationMissing$: Observable<boolean> = this.specificationMissingSubject.asObservable();
  public selectionMismatchEquipment$: Observable<boolean> = this.selectionMismatchEquipmentSubject.asObservable();
  public familyNotExists$: Observable<boolean> = this.familyNotExistsSubject.asObservable();
  public conduitSelectionNominalSize$: Observable<boolean> = this.conduitSelectionNominalSizeSubject.asObservable();
  public systemSelectionRequired$: Observable<boolean> = this.systemSelectionRequiredSubject.asObservable();
  public fittingsOrStraightsSelectionRequired$: Observable<boolean> = this.fittingsOrStraightsSelectionRequiredSubject.asObservable();
  public codeCheckingExceedingMaximumAngleSubject$: Observable<[boolean, number[]]> = this.codeCheckingExceedingMaximumAngleSubject.asObservable();
  public processingApplSystemDataSubject$: Observable<number> = this.processingApplSystemDataSubject.asObservable();
  public updatingNominalSizeStatusSubject$: Observable<number[]> = this.updatingNominalSizeStatusSubject.asObservable();

  public setSelectionMismatchCodeChecking(value: boolean): void {
    this.selectionMismatchCodeCheckingSubject.next(value);    
  }

  public getSelectionMismatchCodeChecking(): boolean {
    return this.selectionMismatchCodeCheckingSubject.getValue();
  }

  public setInvalidSelection(value: boolean): void {
    this.invalidSelectionSubject.next(value);    
  }

  public getInvalidSelection(): boolean {
    return this.invalidSelectionSubject.getValue();
  }

  public setStructureSelectionMissing(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getStructureSelectionMissing(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setSelectionMismatchConduits(value: boolean): void {
    this.selectionMismatchConduitsSubject.next(value);    
  }

  public getSelectionMismatchConduits(): boolean {
    return this.selectionMismatchConduitsSubject.getValue();
  }

  public setSpecificationMissing(value: boolean): void {
    this.specificationMissingSubject.next(value);    
  }

  public getSpecificationMissing(): boolean {
    return this.specificationMissingSubject.getValue();
  }

  public setSelectionMismatchEquipment(value: boolean): void {
    this.selectionMismatchEquipmentSubject.next(value);    
  }

  public getSelectionMismatchEquipment(): boolean {
    return this.selectionMismatchEquipmentSubject.getValue();
  }

  public setFamilyNotExists(value: boolean): void {
    this.familyNotExistsSubject.next(value);    
  }

  public getFamilyNotExists(): boolean {
    return this.familyNotExistsSubject.getValue();
  }

  public setConduitSelectionNominalSize(value: boolean): void {
    this.conduitSelectionNominalSizeSubject.next(value);    
  }

  public getConduitSelectionNominalSize(): boolean {
    return this.conduitSelectionNominalSizeSubject.getValue();
  }

  public setSystemSelectionRequired(value: boolean): void {
    this.systemSelectionRequiredSubject.next(value);    
  }

  public getSystemSelectionRequired(): boolean {
    return this.systemSelectionRequiredSubject.getValue();
  }

  public setFittingsOrStraightsSelectionRequired(value: boolean): void {
    this.fittingsOrStraightsSelectionRequiredSubject.next(value);    
  }

  public getFittingsOrStraightsSelectionRequired(): boolean {
    return this.fittingsOrStraightsSelectionRequiredSubject.getValue();
  }

  public setCodeCheckingExceedingMaximumAngle(isExceeded: boolean, maxAngle: number, bendAngle: number): void {
    this.codeCheckingExceedingMaximumAngleSubject.next([isExceeded,[ maxAngle, bendAngle]]);    
  }

  public getCodeCheckingExceedingMaximumAngle(): [boolean, number[]] {
    return this.codeCheckingExceedingMaximumAngleSubject.getValue();
  }

  public setProcessingApplySystemData(value: number): void {
    this.processingApplSystemDataSubject.next(value);    
  }

  public getProcessingApplySystemData(): number {
    return this.processingApplSystemDataSubject.getValue();
  }

  public setUpdatingNominalSizeStatus(count: number, totalCount: number): void {
    this.updatingNominalSizeStatusSubject.next([ count, totalCount]);    
  }

  public getUpdatingNominalSizeStatus(): number[] {
    return this.updatingNominalSizeStatusSubject.getValue();
  }
  
}