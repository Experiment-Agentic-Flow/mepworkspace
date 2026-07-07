import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NewModelScanService } from './new-model-scan.service';

describe('NewModelScanService', () => {
  let subject: NewModelScanService;

  beforeEach(() => {
    jest.useFakeTimers();
    TestBed.configureTestingModule({ providers: [NewModelScanService] });
    subject = TestBed.inject(NewModelScanService);
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should return idle state when projectId is null', () => {
    expect(subject.getState(null)()).toBe('idle');
  });

  it('should transition from scanning to scanned when startScan is called', () => {
    subject.startScan('project-1');

    expect(subject.getState('project-1')()).toBe('scanning');

    jest.runOnlyPendingTimers();

    expect(subject.getState('project-1')()).toBe('scanned');
  });

  it('should track scan state independently per project', () => {
    subject.startScan('project-1');

    expect(subject.getState('project-1')()).toBe('scanning');
    expect(subject.getState('project-2')()).toBe('idle');

    jest.runOnlyPendingTimers();

    expect(subject.getState('project-1')()).toBe('scanned');
    expect(subject.getState('project-2')()).toBe('idle');
  });

  it('should support re-scan after scanned state', () => {
    subject.startScan('project-1');
    jest.runOnlyPendingTimers();

    expect(subject.getState('project-1')()).toBe('scanned');

    subject.startScan('project-1');

    expect(subject.getState('project-1')()).toBe('scanning');

    jest.runOnlyPendingTimers();

    expect(subject.getState('project-1')()).toBe('scanned');
  });

  it('should return false from isScanned when project is null or not scanned', () => {
    expect(subject.isScanned(null)).toBe(false);
    expect(subject.isScanned('project-1')).toBe(false);
  });

  it('should return true from isScanned when project scan is complete', () => {
    subject.startScan('project-1');
    jest.runOnlyPendingTimers();

    expect(subject.isScanned('project-1')).toBe(true);
  });
});
