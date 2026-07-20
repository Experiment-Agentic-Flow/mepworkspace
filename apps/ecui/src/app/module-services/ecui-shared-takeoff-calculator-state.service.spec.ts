import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { of } from 'rxjs';

import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { EcuiSharedTakeoffCalculatorStateService } from './ecui-shared-takeoff-calculator-state.service';

describe('EcuiSharedTakeoffCalculatorStateService', () => {
  let service: EcuiSharedTakeoffCalculatorStateService;

  const annotationsFacadeStub = <any>{
    annotationLength$: of(),
    annotationCount$: of(),
    annotationGroups$: of(),
    annotationsSaved$: of(),
    currentAnnotation$: of(),

    linkAnnotationGroup(groupId: string, takeoffId: string) {},
    unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {},
  };

  const annotationQuantityProcessorStub = {
    getMeasurementQuantities(annotationGroup: AnnotationGroup): Quantities {
      const qtys = {} as Quantities;
      qtys.countedCount = 0;
      qtys.totalLength = annotationGroup.annotations[0]['length'];
      qtys.totalArea = annotationGroup.annotations[0]['area'];
      return qtys;
    },
  };

  const estimatesFacadeStub = <any>{
    get selectedEstimateMeasurementSystem$() {
      return of(MeasurementSystem.UsScale);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationQuantityProcessor, useFactory: () => annotationQuantityProcessorStub },
      ],
    });
    service = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should call linkAnnotationGroup on AnnotationsFacade when linkAnnotationGroup is called', () => {
      const facade = TestBed.inject(AnnotationsFacade);
      const facadeSpy = jest.spyOn(facade, 'linkAnnotationGroup');

      service.linkAnnotationGroup('g1', 't1');

      expect(facadeSpy).toHaveBeenCalledWith('g1', 't1');
      expect(facadeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call unlinkTakeoffs on AnnotationsFacade when unlinkTakeoffs is called', () => {
      const facade = TestBed.inject(AnnotationsFacade);
      const facadeSpy = jest.spyOn(facade, 'unlinkTakeoffs');
      const unlinkIds: UnlinkTakeoffId[] = [{ takeoffId: '1' }];

      service.unlinkTakeoffs(unlinkIds);

      expect(facadeSpy).toHaveBeenCalledWith(unlinkIds);
      expect(facadeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('isMetricAnnotations', () => {
    it('should set isMetricAnnotations to false when MeasurementSystem is UsScale', () => {
      expect(service.isMetricAnnotations).toBe(false);
    });

    it('should return imperial units when isMetricAnnotations is false', () => {
      service.isMetricAnnotations = false;

      expect(service.getDrawingAreaUnit()).toBe('sqft');
      expect(service.getDrawingLengthUnit()).toBe('ft');
      expect(service.getDrawingCountUnit()).toBe('each');
    });

    it('should return metric units when isMetricAnnotations is true', () => {
      service.isMetricAnnotations = true;

      expect(service.getDrawingAreaUnit()).toBe('m2');
      expect(service.getDrawingLengthUnit()).toBe('m');
      expect(service.getDrawingCountUnit()).toBe('each');
    });
  });

  describe('getAnnotationGroupLength', () => {
    it('should return undefined when annotationGroup is undefined', () => {
      const result = service.getAnnotationGroupLength(undefined);

      expect(result).toBeUndefined();
    });

    it('should return the totalLength from the processor when annotationGroup has annotations', () => {
      const annotation = { id: '1', area: 3, length: 5 } as Annotation;
      const annotationGroup = { id: '1', annotations: [annotation] } as AnnotationGroup;

      const result = service.getAnnotationGroupLength(annotationGroup);

      expect(result).toBe(5);
    });
  });

  describe('getAnnotationGroupCount', () => {
    it('should return undefined when annotationGroup is undefined', () => {
      const result = service.getAnnotationGroupCount(undefined);

      expect(result).toBeUndefined();
    });

    it('should return the countedCount from the processor when annotationGroup has annotations', () => {
      const annotation = { id: '1', area: 3, length: 5 } as Annotation;
      const annotationGroup = { id: '1', annotations: [annotation] } as AnnotationGroup;

      const result = service.getAnnotationGroupCount(annotationGroup);

      expect(result).toBe(0);
    });
  });

  describe('getAnnotationGroupArea', () => {
    it('should return undefined when annotationGroup is undefined', () => {
      const result = service.getAnnotationGroupArea(undefined);

      expect(result).toBeUndefined();
    });

    it('should return the totalArea from the processor when annotationGroup has annotations', () => {
      const annotation = { id: '1', area: 7, length: 5 } as Annotation;
      const annotationGroup = { id: '1', annotations: [annotation] } as AnnotationGroup;

      const result = service.getAnnotationGroupArea(annotationGroup);

      expect(result).toBe(7);
    });
  });

  describe('general', () => {
    it('coverage', () => {
      // COVERAGE_ONLY
      const service: EcuiSharedTakeoffCalculatorStateService = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);
      const a = { id: '1', area: 3, length: 2 } as Annotation;
      const ag = { id: '1', annotations: [a] } as AnnotationGroup;

      service.unlinkTakeoffs([]);
      service.linkAnnotationGroup('1', '2');
      let count = service.getAnnotationGroupCount(undefined);
      let length = service.getAnnotationGroupLength(undefined);
      let area = service.getAnnotationGroupArea(undefined);
      expect(count).toBeUndefined();
      expect(length).toBeUndefined();
      expect(area).toBeUndefined();

      count = service.getAnnotationGroupCount(ag);
      length = service.getAnnotationGroupLength(ag);
      area = service.getAnnotationGroupArea(ag);
      expect(count).toBe(0);
      expect(length).toBe(2);
      expect(area).toBe(3);
    });
  });
});
