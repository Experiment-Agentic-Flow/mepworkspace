/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../constants/global-constants';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { AcrylicSurfaceService } from './acrylic-surface.service';
import { AcrylicSurfaceComponent } from './acrylic-surface.component';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('AcrylicSurfaceService', () => {
  let component: AcrylicSurfaceComponent;
  let fixture: ComponentFixture<AcrylicSurfaceComponent>;
  let service: AcrylicSurfaceService;
  let localStorageService: jest.Mocked<LocalStorageService>;

  beforeEach(async () => {
    const localStorageServiceMock = {
      updateDispatchLocalStorage: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [AcrylicSurfaceComponent],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        AcrylicSurfaceService,
        { provide: LocalStorageService, useValue: localStorageServiceMock },
        provideZoneChangeDetection(),
      ],
    });

    service = TestBed.inject(AcrylicSurfaceService);
    localStorageService = TestBed.inject(LocalStorageService) as jest.Mocked<LocalStorageService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AcrylicSurfaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add event listener on ngOnInit', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    component.ngOnInit();
    expect(addEventListenerSpy).toHaveBeenCalledWith(GlobalConstants.STORAGE, expect.any(Function));
  });

  it('should initialize with isVisible$ as false', (done) => {
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });

  it('should call updateDispatchLocalStorage and set isVisibleSubject to true when show is called', (done) => {
    service.show();
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(service['localStorageKey'], 'true');
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should call updateDispatchLocalStorage and set isVisibleSubject to false when hide is called', (done) => {
    service.hide();
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(service['localStorageKey'], 'false');
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });

  it('should update isVisibleSubject based on local storage changes', (done) => {
    const event = new StorageEvent('storage', { key: service['localStorageKey'], newValue: 'true' });
    service.syncState(event);
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should handle local storage changes with a false value', (done) => {
    const event = new StorageEvent('storage', { key: service['localStorageKey'], newValue: 'false' });
    service.syncState(event);
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });

  it('should not update isVisibleSubject if event key is different', (done) => {
    const event = new StorageEvent('storage', { key: 'otherKey', newValue: 'true' });
    service['isVisibleSubject'].next(false); // Reset to false
    service.syncState(event);
    service.isVisible$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });

  it('should add event listener on initialization', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const serviceInstance = new AcrylicSurfaceService(localStorageService);
    expect(addEventListenerSpy).toHaveBeenCalledWith(GlobalConstants.STORAGE, expect.any(Function));
  });
});
