import { TestBed } from '@angular/core/testing';
import { StorageType } from '../models/storage-type';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  const sampleValue = 'a1b2c3d4';

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  afterAll(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it(
    'should set role_choice without error when client storage is supported ' +
      'when calling setReportRoleChoice() and getReportRoleChoice()',
    () => {
      service.isClientStorageSupported = true;
      service.setReportRoleChoice(sampleValue);
      const result = service.getReportRoleChoice();
      expect(result).toEqual(sampleValue);
    }
  );

  it('should clear role_choice without error when client storage is supported when calling clearReportRoleChoice()', () => {
    service.isClientStorageSupported = true;
    service.clearReportRoleChoice();
    const result = service.getReportRoleChoice();
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling getReportRoleChoice()', () => {
    service.isClientStorageSupported = false;
    const result = service.getReportRoleChoice();
    expect(result).toEqual(null);
  });

  it(
    'should set customer_id without error when client storage is supported ' +
      'when calling setReportParentCustomerId() and getReportParentCustomerId()',
    () => {
      service.isClientStorageSupported = true;
      service.setParentCustomer(sampleValue, sampleValue);
      const result = service.getParentCustomerId();
      expect(result).toEqual(sampleValue);
    }
  );

  it('should clear customer_id without error when client storage is supported when calling clearReportParentCustomerId()', () => {
    service.isClientStorageSupported = true;
    service.clearParentCustomer();
    const result = service.getParentCustomerId();
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling getReportParentCustomerId()', () => {
    service.isClientStorageSupported = false;
    const result = service.getParentCustomerId();
    expect(result).toEqual(null);
  });

  it(
    'should set customer_id without error when client storage is supported ' +
      'when calling setReportChildCustomerId() and getReportChildCustomerId()',
    () => {
      service.isClientStorageSupported = true;
      service.setChildCustomer(sampleValue, sampleValue);
      const result = service.getChildCustomerId();
      expect(result).toEqual(sampleValue);
    }
  );

  it('should clear customer_id without error when client storage is supported when calling clearReportChildCustomerId()', () => {
    service.isClientStorageSupported = true;
    service.clearChildCustomer();
    const result = service.getChildCustomerId();
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling getReportChildCustomerId()', () => {
    service.isClientStorageSupported = false;
    const result = service.getChildCustomerId();
    expect(result).toEqual(null);
  });

  it(
    'should set redirectUrl without error when client storage is supported ' +
      'when calling setRedirectUrl() and getRedirectUrl()',
    () => {
      service.isClientStorageSupported = true;
      service.setRedirectUrl(sampleValue);
      const result = service.getRedirectUrl();
      expect(result).toEqual(sampleValue);
    }
  );

  it('should clear redirectUrl without error when client storage is supported when calling clearRedirectUrl()', () => {
    service.isClientStorageSupported = true;
    service.clearRedirectUrl();
    const result = service.getRedirectUrl();
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling getRedirectUrl()', () => {
    service.isClientStorageSupported = false;
    const result = service.getRedirectUrl();
    expect(result).toEqual(null);
  });

  it('should set the value without error when client storage is supported ' + 'when calling write() and read()', () => {
    service.isClientStorageSupported = true;
    service.write(sampleValue, sampleValue, StorageType.session);
    const result = service.read(sampleValue, StorageType.session);
    expect(result).toEqual(sampleValue);
  });

  it('should clear the value without error when client storage is supported when calling clear()', () => {
    service.isClientStorageSupported = true;
    service.clear(sampleValue, StorageType.session);
    const result = service.read(sampleValue, StorageType.session);
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling read()', () => {
    service.isClientStorageSupported = false;
    const result = service.read(sampleValue, StorageType.session);
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling write()', () => {
    service.isClientStorageSupported = false;
    service.write(sampleValue, sampleValue, StorageType.session);
    const result = service.read(sampleValue, StorageType.session);
    expect(result).toEqual(null);
  });

  it('should not error when client storage is unsupported when calling clear()', () => {
    service.isClientStorageSupported = false;
    service.write(sampleValue, sampleValue, StorageType.session);
    service.clear(sampleValue, StorageType.session);
    const result = service.read(sampleValue, StorageType.session);
    expect(result).toEqual(null);
  });
});
