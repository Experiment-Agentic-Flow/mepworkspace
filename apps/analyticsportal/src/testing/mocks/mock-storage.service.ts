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
import { StorageType } from '../../../src/app/models/storage-type';

@Injectable({
  providedIn: 'root'
})
export class MockStorageService {

  public readonly keyReportRoleChoice: string = 'reportRoleChoice';
  public readonly keyReportParentCustomerId: string = 'reportParentCustomerId';
  public readonly keyRedirectUrl: string = 'redirectUrl';
  public readonly keyReportChildCustomerId: string = 'reportChildCustomerId';

  public isClientStorageSupported = true;

  constructor() {
  }

  // ReportRoleChoice

  public getReportRoleChoice(): string {
    return 'getReportRoleChoice';
  }

  public setReportRoleChoice(value: string): void {
  }

  public clearReportRoleChoice(): void {
  }

  // ReportParentCustomerId

  public getReportParentCustomerId(): string {
    return 'getReportRoleChoice';
  }

  public setReportParentCustomerId(value: string): void {
  }

  public clearReportParentCustomerId(): void {
  }

  // ReportChildCustomerId

  public getReportChildCustomerId(): string {
    return 'getReportRoleChoice';
  }

  public setReportChildCustomerId(value: string): void {
  }

  public clearReportChildCustomerId(): void {
  }

  // RedirectUrl

  public getRedirectUrl(): string {
    return 'getReportRoleChoice';
  }

  public setRedirectUrl(value: string): void {
  }

  public clearRedirectUrl(): void {
  }

  // Base methods

  public clear(key: string, type: StorageType): void {
  }

  public read(key: string, type: StorageType): string {
    return 'getReportRoleChoice';
  }

  public write(key: string, value: string, type: StorageType): void {
  }

  public getStorageFromType(type: StorageType): Storage {
    return {} as Storage;
  }
}
