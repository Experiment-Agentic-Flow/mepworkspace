/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { WorksharingService } from './sysque-worksharing.service';

describe('WorksharingService', () => {
  let service: WorksharingService;

  beforeEach(() => {
    service = TestBed.inject(WorksharingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get WorksharingSyncNecessary', () => {
    expect(service).toBeTruthy();
    service.setWorksharingSyncNecessary(true);
    let result = service.getWorksharingSyncNecessary();
    expect(result).toEqual(true);

    service.setWorksharingSyncNecessary(false);
    result = service.getWorksharingSyncNecessary();
    expect(result).toEqual(false);
  });

  it('should set and get WorksharingInProgress', () => {
    expect(service).toBeTruthy();
    service.setWorksharingInProgress(true);
    let result = service.getWorksharingInProgress();
    expect(result).toEqual(true);

    service.setWorksharingInProgress(false);
    result = service.getWorksharingInProgress();
    expect(result).toEqual(false);
  });

  it('should set and get DefaultTypeNotFoundForDuplicate', () => {
    expect(service).toBeTruthy();
    service.setDefaultTypeNotFoundForDuplicate(true);
    let result = service.getDefaultTypeNotFoundForDuplicate();
    expect(result).toEqual(true);

    service.setDefaultTypeNotFoundForDuplicate(false);
    result = service.getDefaultTypeNotFoundForDuplicate();
    expect(result).toEqual(false);
  });
});
