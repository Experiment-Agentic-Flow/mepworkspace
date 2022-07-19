import { TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';

import { AnnotationFiltersService } from './annotation-filters.service';

describe('AnnotationFiltersService', () => {
  let annotationFiltersService: AnnotationFiltersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    annotationFiltersService = TestBed.inject(AnnotationFiltersService);
  });

  it('should be created', () => {
    expect(annotationFiltersService).toBeTruthy();
  });

  describe('appendTakeoffIdsToFilter()', () => {
    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds = ${JSON.stringify(takeoffIds)} in the filterTakeoffIds collection`, () => {
        annotationFiltersService.appendTakeoffIdsToFilter(takeoffIds);

        expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });

    it(`should append a new takeoffId to the filterTakeoffIds collection`, function () {
      annotationFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_2']);

      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    it(`should add unique takeoffIds in the filterTakeoffIds collection`, () => {
      annotationFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_2', 'takeoffId_2']);

      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds filter if actual filter is = '${JSON.stringify(takeoffIds)}'`, () => {
        spyOn(annotationFiltersService, 'getFilterTakeoffIds').and.returnValue(takeoffIds);

        annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_1']);

        expect((annotationFiltersService as any).filterTakeoffIds).toEqual(null);
      });
    });
  });

  describe('setOrClearFilterTakeoffIds()', () => {
    it('should set filters if takeoffIds is GUID EMPTY', () => {
      const takeoffIds = [Guid.EMPTY];

      expect(annotationFiltersService.setOrClearFilterTakeoffIds(takeoffIds));
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });

    [null, undefined].forEach((takeoffIds) => {
      it(`should clear the annotations filter for takeoffIds = '${takeoffIds}'`, () => {
        expect(annotationFiltersService.setOrClearFilterTakeoffIds(takeoffIds));
        expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });
  });

  describe('clearFilterTakeoffIds()', () => {
    it('should clear the takeoffIds filter', () => {
      const takeoffIds = ['takeoffId1'];
      annotationFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);

      annotationFiltersService.clearFilterTakeoffIds();
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
    });
  });

  describe('setFilterTakeoffIds()', () => {
    it('should set the takeoffIds filter', () => {
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);

      const takeoffIds = ['takeoffId1'];
      annotationFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });
  });
});
