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

  it('should set and get ProcessingConduitFittings', () => {
    expect(service).toBeTruthy();
    service.setProcessingConduitFittings(6);
    let result = service.getProcessingConduitFittings();
    expect(result).toEqual(6);
  });

  it('should set and get ProcessingConduits', () => {
    expect(service).toBeTruthy();
    service.setProcessingConduits(2);
    let result = service.getProcessingConduits();
    expect(result).toEqual(2);
  });

  it('should set and get ProcessingFieldFabConduits', () => {
    expect(service).toBeTruthy();
    service.setProcessingFieldFabConduits(3);
    let result = service.getProcessingFieldFabConduits();
    expect(result).toEqual(3);
  });

  it('should set and get ProcessingFabConduitsConnectivity', () => {
    expect(service).toBeTruthy();
    service.setProcessingFabConduitsConnectivity(3);
    let result = service.getProcessingFabConduitsConnectivity();
    expect(result).toEqual(3);
  });

  it('should set and get ProcessingExtendTrimError', () => {
    expect(service).toBeTruthy();
    service.setProcessingExtendTrimError(true);
    let result = service.getProcessingExtendTrimError();
    expect(result).toEqual(true);

    service.setProcessingExtendTrimError(false);
    result = service.getProcessingExtendTrimError();
    expect(result).toEqual(false);
  });

  it('should set and get ProcessingConduitRunsBendAngleError', () => {
    expect(service).toBeTruthy();
    service.setProcessingConduitRunsBendAngleError(true);
    let result = service.getProcessingConduitRunsBendAngleError();
    expect(result).toEqual(true);

    service.setProcessingConduitRunsBendAngleError(false);
    result = service.getProcessingConduitRunsBendAngleError();
    expect(result).toEqual(false);
  });

  it('should set and get ProcessingConduitRunsAngleError', () => {
    expect(service).toBeTruthy();
    service.setProcessingConduitRunsAngleError(1, 2);
    let result = service.getProcessingConduitRunsAngleError();
    expect(result).toEqual([1, 2]);
  });

  it('should set and get ProcessingTakeOffFittings', () => {
    expect(service).toBeTruthy();
    service.setProcessingTakeOffFittings(1);
    let result = service.getProcessingTakeOffFittings();
    expect(result).toEqual(1);
  });
});
