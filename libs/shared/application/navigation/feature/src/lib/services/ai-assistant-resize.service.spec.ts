/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AiAssistantResizeService, AiPanelSize } from './ai-assistant-resize.service';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

describe('AiAssistantResizeService', () => {
  let service: AiAssistantResizeService;
  const mockLocalStorageService = {
    get: jest.fn().mockReturnValue(null),
    set: jest.fn(),
  } as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AiAssistantResizeService, { provide: LocalStorageService, useValue: mockLocalStorageService }],
    });
    service = TestBed.inject(AiAssistantResizeService);
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getDefaultSize', () => {
    it('should return default width of 350', () => {
      const size = service.getDefaultSize();
      expect(size.width).toBe(350);
    });

    it('should return default height as 50% of viewport height', () => {
      const size = service.getDefaultSize();
      expect(size.height).toBe(Math.floor(window.innerHeight / 2));
    });
  });

  describe('getStoredSize', () => {
    it('should return default size when localStorage is empty', () => {
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue(undefined);
      const size = service.getStoredSize();
      expect(size).toEqual(service.getDefaultSize());
    });

    it('should return stored size from localStorage', () => {
      const storedSize: AiPanelSize = { width: 500, height: 600 };
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue(storedSize);

      const size = service.getStoredSize();
      expect(size).toEqual(storedSize);
    });

    it('should return default size when localStorage contains non-numeric values', () => {
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue({ width: 'abc', height: 'xyz' });
      const size = service.getStoredSize();
      expect(size).toEqual(service.getDefaultSize());
    });

    it('should clamp width to minimum constraint', () => {
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue({ width: 100, height: 400 });
      const size = service.getStoredSize();
      expect(size.width).toBe(350); // minWidth
    });

    it('should clamp height to minimum constraint', () => {
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue({ width: 400, height: 50 });

      const size = service.getStoredSize();
      expect(size.height).toBe(300); // minHeight
    });

    it('should clamp width to maximum constraint', () => {
      const veryLargeWidth = window.innerWidth * 2;

      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue({ width: veryLargeWidth, height: 400 });

      const size = service.getStoredSize();
      expect(size.width).toBe(window.innerWidth * 0.8); // maxWidthPercent
    });

    it('should clamp height to maximum constraint', () => {
      const veryLargeHeight = window.innerHeight * 2;
      const mockLocalStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(mockLocalStorageService, 'get').mockReturnValue({ width: 400, height: veryLargeHeight });
      const size = service.getStoredSize();
      expect(size.height).toBe(window.innerHeight * 0.93); // maxHeightPercent
    });
  });

  describe('saveSize', () => {
    it('should save size to localStorage', () => {
       const mockLocalStorageService = TestBed.inject(LocalStorageService);
      const spyLocalStorage =jest.spyOn(mockLocalStorageService, 'set').mockReturnValue();

      const newSize: AiPanelSize = { width: 500, height: 600 };
      service.saveSize(newSize);
      expect(spyLocalStorage).toHaveBeenCalledWith('ai-assistant-size', newSize);
    });
  });
});
