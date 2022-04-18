import { TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';

import { DrawingFiltersService } from './drawing-filters.service';

describe('DrawingFiltersService', () => {
  let drawingFiltersService: DrawingFiltersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    drawingFiltersService = TestBed.inject(DrawingFiltersService);
  });

  it('should be created', () => {
    expect(drawingFiltersService).toBeTruthy();
  });

  describe('appendTakeoffIdsToFilter()', () => {
    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds = ${JSON.stringify(takeoffIds)} in the filterTakeoffIds collection`, () => {
        drawingFiltersService.appendTakeoffIdsToFilter(takeoffIds);

        expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });

    it(`should append a new takeoffId to the filterTakeoffIds collection`, function () {
      drawingFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      drawingFiltersService.appendTakeoffIdsToFilter(['takeoffId_2']);

      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    it(`should add unique takeoffIds in the filterTakeoffIds collection`, () => {
      drawingFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      drawingFiltersService.appendTakeoffIdsToFilter(['takeoffId_2', 'takeoffId_2']);

      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds filter if actual filter is = '${JSON.stringify(takeoffIds)}'`, () => {
        spyOn(drawingFiltersService, 'getFilterTakeoffIds').and.returnValue(takeoffIds);

        drawingFiltersService.appendTakeoffIdsToFilter(['takeoffId_1']);

        expect((drawingFiltersService as any).filterTakeoffIds).toEqual(null);
      });
    });
  });

  describe('setOrClearFilterTakeoffIds()', () => {
    it('should set filters if takeoffIds is GUID EMPTY', () => {
      const takeoffIds = [Guid.EMPTY];

      expect(drawingFiltersService.setOrClearFilterTakeoffIds(takeoffIds)).toEqual(true);
      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });

    [null, undefined].forEach((takeoffIds) => {
      it(`should clear the annotations filter for takeoffIds = '${takeoffIds}'`, () => {
        expect(drawingFiltersService.setOrClearFilterTakeoffIds(takeoffIds)).toEqual(false);
        expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });
  });

  describe('clearFilterTakeoffIds()', () => {
    it('should clear the takeoffIds filter', () => {
      const takeoffIds = ['takeoffId1'];
      drawingFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);

      drawingFiltersService.clearFilterTakeoffIds();
      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(null);
    });
  });

  describe('setFilterTakeoffIds()', () => {
    it('should set the takeoffIds filter', () => {
      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(null);

      const takeoffIds = ['takeoffId1'];
      drawingFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(drawingFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });
  });
});
