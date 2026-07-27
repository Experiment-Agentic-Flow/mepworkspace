import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { WbsLoadSaveService } from './wbs-load-save.service';
import { WbsTypeService } from './wbstype.service';
import { WbsService } from './wbs.service';
import { WbsHierarchyService } from './wbshierarchy.service';

describe('WbsLoadSaveService', () => {
  let service: WbsLoadSaveService;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        { provide: WbsTypeService, useValue: {} },
        { provide: WbsService, useValue: {} },
        { provide: WbsHierarchyService, useValue: {} },
      ],
    });

    service = TestBed.inject(WbsLoadSaveService);
  });

  describe('component creation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });
  });

  describe('clearLoadHierarchiesFailed', () => {
    it('should reset wbsHierarchiesLoadFailed$ to null when called', () => {
      // Arrange: set a non-null value to simulate a prior failure
      const error = new HttpErrorResponse({ status: 500 });
      (service.wbsHierarchiesLoadFailed$ as any).next(error);
      expect(service.wbsHierarchiesLoadFailed$.getValue()).toBe(error);

      // Act
      service.clearLoadHierarchiesFailed();

      // Assert
      expect(service.wbsHierarchiesLoadFailed$.getValue()).toBeNull();
    });

    it('should be a no-op when wbsHierarchiesLoadFailed$ is already null', () => {
      expect(service.wbsHierarchiesLoadFailed$.getValue()).toBeNull();
      expect(() => service.clearLoadHierarchiesFailed()).not.toThrow();
      expect(service.wbsHierarchiesLoadFailed$.getValue()).toBeNull();
    });
  });

  describe('clearLoadIntersectsFailed', () => {
    it('should reset wbsItemIntersectsLoadFailed$ to null when called', () => {
      // Arrange: set a non-null value to simulate a prior failure
      const error = new HttpErrorResponse({ status: 404 });
      (service.wbsItemIntersectsLoadFailed$ as any).next(error);
      expect(service.wbsItemIntersectsLoadFailed$.getValue()).toBe(error);

      // Act
      service.clearLoadIntersectsFailed();

      // Assert
      expect(service.wbsItemIntersectsLoadFailed$.getValue()).toBeNull();
    });

    it('should be a no-op when wbsItemIntersectsLoadFailed$ is already null', () => {
      expect(service.wbsItemIntersectsLoadFailed$.getValue()).toBeNull();
      expect(() => service.clearLoadIntersectsFailed()).not.toThrow();
      expect(service.wbsItemIntersectsLoadFailed$.getValue()).toBeNull();
    });
  });
});
