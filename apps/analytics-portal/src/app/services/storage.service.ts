/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { Injectable } from '@angular/core';
import { StorageType } from '../models/storage-type';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  public readonly keyReportRoleChoice: string = 'reportRoleChoice';
  public readonly keyReportParentCustomerId: string = 'reportParentCustomerId';
  public readonly keyRedirectUrl: string = 'redirectUrl';
  public readonly keyReportChildCustomerId: string = 'reportChildCustomerId';

  public isClientStorageSupported = false;

  constructor() {
    this.isClientStorageSupported = window.sessionStorage !== undefined;
  }

  // ReportRoleChoice

  public getReportRoleChoice(): string {
    return this.read(this.keyReportRoleChoice, StorageType.session);
  }

  public setReportRoleChoice(value: string): void {
    this.write(this.keyReportRoleChoice, value, StorageType.session);
  }

  public clearReportRoleChoice(): void {
    this.clear(this.keyReportRoleChoice, StorageType.session);
  }

  // ReportParentCustomerId

  public getReportParentCustomerId(): string {
    return this.read(this.keyReportParentCustomerId, StorageType.session);
  }

  public setReportParentCustomerId(value: string): void {
    this.write(this.keyReportParentCustomerId, value, StorageType.session);
  }

  public clearReportParentCustomerId(): void {
    this.clear(this.keyReportParentCustomerId, StorageType.session);
  }

  // ReportChildCustomerId

  public getReportChildCustomerId(): string {
    return this.read(this.keyReportChildCustomerId, StorageType.session);
  }

  public setReportChildCustomerId(value: string): void {
    this.write(this.keyReportChildCustomerId, value, StorageType.session);
  }

  public clearReportChildCustomerId(): void {
    this.clear(this.keyReportChildCustomerId, StorageType.session);
  }

  // RedirectUrl

  public getRedirectUrl(): string {
    return this.read(this.keyRedirectUrl, StorageType.local);
  }

  public setRedirectUrl(value: string): void {
    this.write(this.keyRedirectUrl, value, StorageType.local);
  }

  public clearRedirectUrl(): void {
    this.clear(this.keyRedirectUrl, StorageType.local);
  }

  // Base methods

  public clear(key: string, type: StorageType): void {
    if (!this.isClientStorageSupported) {
      return;
    }
    const storage = this.getStorageFromType(type);
    return storage.removeItem(key);
  }

  public read(key: string, type: StorageType): string {
    if (!this.isClientStorageSupported) {
      return null;
    }
    const storage = this.getStorageFromType(type);
    return storage.getItem(key);
  }

  public write(key: string, value: string, type: StorageType): void {
    if (!this.isClientStorageSupported) {
      return;
    }
    const storage = this.getStorageFromType(type);
    storage.setItem(key, value);
  }

  public getStorageFromType(type: StorageType): Storage {
    let result: Storage = null;

    switch (type) {
      case StorageType.session:
        result = window.sessionStorage;
        break;

      case StorageType.local:
        result = window.localStorage;
        break;
    }

    return result;
  }
}
