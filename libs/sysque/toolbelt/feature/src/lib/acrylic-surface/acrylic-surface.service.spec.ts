/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { AcrylicSurfaceService } from './acrylic-surface.service';
import { GlobalConstants } from '../constants/global-constants';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';

jest.mock('../../../../utils/src/lib/local-storage/local-storage.service');

describe('AcrylicSurfaceService', () => {
  let service: AcrylicSurfaceService;
  let localStorageServiceMock: jest.Mocked<LocalStorageService>;

  beforeEach(() => {
    localStorageServiceMock = {
      localStorageUpdate$: new BehaviorSubject<string>(''),
      updateStorage: jest.fn(),
      getStorage: jest.fn(),
      updateDispatchLocalStorage: jest.fn(),
    } as unknown as jest.Mocked<LocalStorageService>;

    TestBed.configureTestingModule({
      providers: [
        AcrylicSurfaceService,
        { provide: LocalStorageService, useValue: localStorageServiceMock }
      ]
    });

    service = TestBed.inject(AcrylicSurfaceService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call updateDispatchLocalStorage and set isVisible to true when show is called', () => {
    service.show();

    expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith('acrylicOverlay', 'true');
    service.isVisible$.subscribe(isVisible => {
      expect(isVisible).toBe(true);
    });
  });

  it('should call updateDispatchLocalStorage and set isVisible to false when hide is called', () => {
    service.hide();

    expect(localStorageServiceMock.updateDispatchLocalStorage).toHaveBeenCalledWith('acrylicOverlay', 'false');
    service.isVisible$.subscribe(isVisible => {
      expect(isVisible).toBe(false);
    });
  });

  it('should sync state based on local storage changes', () => {
    const event = new StorageEvent('storage', { key: 'acrylicOverlay', newValue: 'true' });

    service.syncState(event);
    service.isVisible$.subscribe(isVisible => {
      expect(isVisible).toBe(true);
    });

    const eventFalse = new StorageEvent('storage', { key: 'acrylicOverlay', newValue: 'false' });
    service.syncState(eventFalse);
    service.isVisible$.subscribe(isVisible => {
      expect(isVisible).toBe(false);
    });
  });

  it('should not sync state if the storage key does not match', () => {
    const event = new StorageEvent('storage', { key: 'otherKey', newValue: 'true' });

    service.syncState(event);
    service.isVisible$.subscribe(isVisible => {
      expect(isVisible).toBe(false);
    });
  });

  it('should add event listener on GlobalConstants.STORAGE on construction', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    new AcrylicSurfaceService(localStorageServiceMock);

    expect(addEventListenerSpy).toHaveBeenCalledWith(GlobalConstants.STORAGE, expect.any(Function));
  });
});
