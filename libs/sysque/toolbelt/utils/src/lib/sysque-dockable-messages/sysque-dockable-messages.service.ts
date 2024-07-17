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

  public selectionMismatchCodeChecking$: Observable<boolean> = this.selectionMismatchCodeCheckingSubject.asObservable();
  public invalidSelection$: Observable<boolean> = this.invalidSelectionSubject.asObservable();
  public structureSelectionMissing$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public selectionMismatchConduits$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public specificationMissing$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public selectionMismatchEquipment$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public familyNotExists$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public conduitSelectionNominalSize$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public systemSelectionRequired$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();
  public fittingsOrStraightsSelectionRequired$: Observable<boolean> = this.structureSelectionMissingSubject.asObservable();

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
    this.structureSelectionMissingSubject.next(value);    
  }

  public getSelectionMismatchConduits(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setSpecificationMissing(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getSpecificationMissing(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setSelectionMismatchEquipment(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getSelectionMismatchEquipment(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setFamilyNotExists(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getFamilyNotExists(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setConduitSelectionNominalSize(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getConduitSelectionNominalSize(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setSystemSelectionRequired(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getSystemSelectionRequired(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }

  public setFittingsOrStraightsSelectionRequired(value: boolean): void {
    this.structureSelectionMissingSubject.next(value);    
  }

  public getFittingsOrStraightsSelectionRequired(): boolean {
    return this.structureSelectionMissingSubject.getValue();
  }
}