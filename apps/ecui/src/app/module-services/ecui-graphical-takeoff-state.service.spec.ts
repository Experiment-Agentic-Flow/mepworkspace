import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EcuiGraphicalTakeoffStateService } from './ecui-graphical-takeoff-state.service';

import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('EcuiGraphicalTakeoffStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacadeStub);

    const estimateItemFacade = {
      get selectedEstimateItem$() {
        return EMPTY;
      },
      selectEstimateItem(estimateItem: EstimateItemModel) {},
    };

    const estimatesFacade = {
      get selectedEstimate$() {
        return EMPTY;
      },
      get selectedEstimateMeasurementSystem$() {
        return of(MeasurementSystem.UsScale);
      },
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

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        EcuiGraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useValue: annotationsFacadeStub },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: EstimateItemsFacade, useFactory: () => estimateItemFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('selectedEstimateItem$', () => {
    it('selectedEstimateItem$ should return selected estimate item from estimate items store', () => {
      const estimateItem = { id: '1' } as EstimateItemModel;
      const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
      spyOnProperty(estimateItemFacade, 'selectedEstimateItem$').and.returnValue(of(estimateItem));
      const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

      const result = [];
      service.selectedEstimateItem$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual({ id: '1' });
    });
  });

  describe('selectEstimateItem', () => {
    it('should select estimate item', () => {
      const estimateItem = { id: '1' } as EstimateItemModel;
      const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
      spyOn(estimateItemsFacade, 'selectEstimateItem');
      const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

      service.selectEstimateItem(estimateItem);

      expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
    });
  });

  describe('saveAnnotationGroupsByAction', () => {
    it('should call the saveAnnotationGroupsByAction on the AnnotationsFacade when saveAnnotationGroupsByAction is called', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.saveAnnotationGroupsByAction(<AnnotationGroupSaveObject[]>[
        { annotationGroup: { id: '1' } as AnnotationGroup },
      ]);

      expect(annotationsFacadeStub.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
        Object({ annotationGroup: Object({ id: '1' }) }),
      ]);
    });
  });

  describe('clearSelectedAnnotationGroup', () => {
    it('should call the clearSelectedAnnotationGroup on the AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.clearSelectedAnnotationGroup();

      expect(annotationsFacadeStub.clearSelectedAnnotations).toHaveBeenCalled();
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should call the deleteAnnotationGroupById on the AnnotationsFacade when deleteAnnotationGroupById is called', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.deleteAnnotationGroupById('1');

      expect(annotationsFacadeStub.deleteAnnotationGroupById).toHaveBeenCalledWith('1');
    });
  });

  describe('selectedEstimate$', () => {
    it('selectedEstimate$ should return selected estimate id and name from store', () => {
      const estimate = { id: '1', name: 'Estimate 1' };
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of(<any>estimate));
      const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

      const result = [];
      service.selectedEstimate$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(estimate);
    });
  });

  describe('getAnnotationGroupQuantities', () => {
    it('should getAnnotationGroupQuantities', () => {
      const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);
      const a = { id: '1', area: 3, length: 2 } as Annotation;
      const ag = { id: '1', annotations: [a] } as AnnotationGroup;

      service.unlinkTakeoffs([]);
      service.linkAnnotationGroup('1', '2');
      let qtys = service.getAnnotationGroupQuantities(undefined);
      expect(qtys.count).toBeUndefined();
      expect(qtys.length).toBeUndefined();
      expect(qtys.area).toBeUndefined();

      qtys = service.getAnnotationGroupQuantities(ag);
      expect(qtys.count).toBeDefined();
      expect(qtys.length).toBeDefined();
      expect(qtys.area).toBeDefined();

      expect(qtys.count.value).toBe(0);
      expect(qtys.length.value).toBe(2);
      expect(qtys.area.value).toBe(3);

      expect(qtys.count.unit).toBe('each');
      expect(qtys.length.unit).toBe('ft');
      expect(qtys.area.unit).toBe('sqft');
    });
  });
});
