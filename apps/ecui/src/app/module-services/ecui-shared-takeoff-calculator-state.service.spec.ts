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

    linkAnnotationGroup(groupId: string, takeoffId: string) {},
    unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {},
  };

  const annotationQuantityProcessor = {
    getMeasurementQuantities(annotationGroup: AnnotationGroup) {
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
        { provide: AnnotationQuantityProcessor, useFactory: () => annotationQuantityProcessor },
      ],
    });
    service = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should call the linkAnnotationGroup on the AnnotationsFacade when linkAnnotationGroup is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'linkAnnotationGroup');
      const subject = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);

      subject.linkAnnotationGroup('g1', 't1');

      expect(facadeSpy).toHaveBeenCalledWith('g1', 't1');
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call the unlinkTakeoffs on the AnnotationsFacade when unlinkTakeoffs is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'unlinkTakeoffs');
      const subject = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);

      subject.unlinkTakeoffs([{ takeoffId: '1' }]);

      expect(facadeSpy).toHaveBeenCalledWith(<UnlinkTakeoffId[]>[{ takeoffId: '1' }]);
    });
  });

  describe('isMetricAnnotations', () => {
    it('should set up isMetricAnnotations', () => {
      let measurementSystem = MeasurementSystem.UsScale;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      const facadeSpy = spyOnProperty(estimatesFacadeStub, 'selectedEstimateMeasurementSystem$', 'get').and.returnValue(
        of(measurementSystem)
      );
      const subject = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);

      expect(subject.isMetricAnnotations).toBe(false);

      expect(subject.getDrawingAreaUnit()).toBe('sqft');
      expect(subject.getDrawingLengthUnit()).toBe('ft');
      expect(subject.getDrawingCountUnit()).toBe('each');

      subject.isMetricAnnotations = true;

      expect(subject.getDrawingAreaUnit()).toBe('m2');
      expect(subject.getDrawingLengthUnit()).toBe('m');
      expect(subject.getDrawingCountUnit()).toBe('each');
    });
  });

  describe('general', () => {
    it('coverage', () => { // COVERAGE_ONLY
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
