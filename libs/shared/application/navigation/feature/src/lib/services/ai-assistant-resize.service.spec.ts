/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AiAssistantResizeService, AiPanelSize } from './ai-assistant-resize.service';

describe('AiAssistantResizeService', () => {
  let service: AiAssistantResizeService;
  const storageKey = 'ai-assistant-size';

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    TestBed.configureTestingModule({
      providers: [AiAssistantResizeService],
    });
    service = TestBed.inject(AiAssistantResizeService);
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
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
      const size = service.getStoredSize();
      expect(size).toEqual(service.getDefaultSize());
    });

    it('should return stored size from localStorage', () => {
      const storedSize: AiPanelSize = { width: 500, height: 600 };
      localStorage.setItem(storageKey, JSON.stringify(storedSize));

      const size = service.getStoredSize();
      expect(size).toEqual(storedSize);
    });

    it('should return default size when localStorage contains non-numeric values', () => {
      localStorage.setItem(storageKey, JSON.stringify({ width: 'abc', height: 'xyz' }));

      const size = service.getStoredSize();
      expect(size).toEqual(service.getDefaultSize());
    });

    it('should clamp width to minimum constraint', () => {
      localStorage.setItem(storageKey, JSON.stringify({ width: 100, height: 400 }));

      const size = service.getStoredSize();
      expect(size.width).toBe(350); // minWidth
    });

    it('should clamp height to minimum constraint', () => {
      localStorage.setItem(storageKey, JSON.stringify({ width: 400, height: 50 }));

      const size = service.getStoredSize();
      expect(size.height).toBe(300); // minHeight
    });

    it('should clamp width to maximum constraint', () => {
      const veryLargeWidth = window.innerWidth * 2;
      localStorage.setItem(storageKey, JSON.stringify({ width: veryLargeWidth, height: 400 }));

      const size = service.getStoredSize();
      expect(size.width).toBe(window.innerWidth * 0.8); // maxWidthPercent
    });

    it('should clamp height to maximum constraint', () => {
      const veryLargeHeight = window.innerHeight * 2;
      localStorage.setItem(storageKey, JSON.stringify({ width: 400, height: veryLargeHeight }));

      const size = service.getStoredSize();
      expect(size.height).toBe(window.innerHeight * 0.93); // maxHeightPercent
    });
  });

  describe('saveSize', () => {
    it('should save size to localStorage', () => {
      const newSize: AiPanelSize = { width: 500, height: 600 };
      service.saveSize(newSize);

      const stored = localStorage.getItem(storageKey);
      expect(stored).toBe(JSON.stringify(newSize));
    });
  });

  describe('clearSize', () => {
    it('should remove size from localStorage', () => {
      localStorage.setItem(storageKey, JSON.stringify({ width: 400, height: 500 }));
      service.clearSize();

      expect(localStorage.getItem(storageKey)).toBeNull();
    });
  });
});
