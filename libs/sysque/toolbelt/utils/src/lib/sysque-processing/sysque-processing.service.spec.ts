/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ProcessingService } from './sysque-processing.service';

describe('ProcessingService', () => {
  let service: ProcessingService;

  beforeEach(() => {
    service = TestBed.inject(ProcessingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get InitializeProcessing', () => {
    expect(service).toBeTruthy();
    service.setInitializeProcessing(true);
    let result = service.getInitializeProcessing();
    expect(result).toEqual(true);

    service.setInitializeProcessing(false);
    result = service.getInitializeProcessing();
    expect(result).toEqual(false);
  });

  it('should set and get ProcessingWorksharingNoAccess', () => {
    expect(service).toBeTruthy();
    service.setProcessingWorksharingNoAccess(true);
    let result = service.getProcessingWorksharingNoAccess();
    expect(result).toEqual(true);

    service.setProcessingWorksharingNoAccess(false);
    result = service.getProcessingWorksharingNoAccess();
    expect(result).toEqual(false);
  });

  it('should set and get ProcessingNoActiveDocument', () => {
    expect(service).toBeTruthy();
    service.setProcessingNoActiveDocument(true);
    let result = service.getProcessingNoActiveDocument();
    expect(result).toEqual(true);

    service.setProcessingNoActiveDocument(false);
    result = service.getProcessingNoActiveDocument();
    expect(result).toEqual(false);
  });

  it('should set and get ProcessingCableTrayFittings', () => {
    expect(service).toBeTruthy();
    service.setProcessingCableTrayFittings(4);
    let result = service.getProcessingCableTrayFittings();
    expect(result).toEqual(4);
  });

  it('should set and get ProcessingCableTrays', () => {
    expect(service).toBeTruthy();
    service.setProcessingCableTrays(6);
    let result = service.getProcessingCableTrays();
    expect(result).toEqual(6);
  });
});