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
  let estimateItemFacadeStub: EstimateItemsFacade;
  let estimatesFacadeStub: EstimatesFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    jest.spyOn(annotationsFacadeStub, 'saveAnnotationGroupsByAction');
    jest.spyOn(annotationsFacadeStub, 'clearSelectedAnnotations');
    jest.spyOn(annotationsFacadeStub, 'deleteAnnotationGroupById');
    jest.spyOn(annotationsFacadeStub, 'unlinkTakeoffs');
    jest.spyOn(annotationsFacadeStub, 'linkAnnotationGroup');

    estimateItemFacadeStub = {
      get selectedEstimateItem$() {
        return EMPTY;
      },
      selectEstimateItem(_estimateItem: EstimateItemModel) {},
    } as unknown as EstimateItemsFacade;

    estimatesFacadeStub = {
      get selectedEstimate$() {
        return EMPTY;
      },
      get selectedEstimateMeasurementSystem$() {
        return of(MeasurementSystem.UsScale);
      },
    } as unknown as EstimatesFacade;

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
        { provide: EstimateItemsFacade, useValue: estimateItemFacadeStub },
        { provide: EstimatesFacade, useValue: estimatesFacadeStub },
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
    it('should return the selected estimate item when selectedEstimateItem$ is subscribed', () => {
      const estimateItem = { id: '1' } as EstimateItemModel;
      jest.spyOn(estimateItemFacadeStub, 'selectedEstimateItem$', 'get').mockReturnValue(of(estimateItem));
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      const result: EstimateItemModel[] = [];
      subject.selectedEstimateItem$.subscribe((res) => result.push(res));

      expect(result.length).toBe(1);
      expect(result[0]).toEqual({ id: '1' } as EstimateItemModel);
    });
  });

  describe('selectEstimateItem', () => {
    it('should delegate to estimateItemsFacade when selectEstimateItem is called', () => {
      const estimateItem = { id: '1' } as EstimateItemModel;
      jest.spyOn(estimateItemFacadeStub, 'selectEstimateItem');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.selectEstimateItem(estimateItem);

      expect(estimateItemFacadeStub.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
      expect(estimateItemFacadeStub.selectEstimateItem).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveAnnotationGroupsByAction', () => {
    it('should call saveAnnotationGroupsByAction on AnnotationsFacade when called with annotation groups', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
      const annotationGroups = <AnnotationGroupSaveObject[]>[
        { annotationGroup: { id: '1' } as AnnotationGroup },
      ];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(annotationsFacadeStub.saveAnnotationGroupsByAction).toHaveBeenCalledWith(annotationGroups);
      expect(annotationsFacadeStub.saveAnnotationGroupsByAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearSelectedAnnotationGroup', () => {
    it('should call clearSelectedAnnotations on AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.clearSelectedAnnotationGroup();

      expect(annotationsFacadeStub.clearSelectedAnnotations).toHaveBeenCalled();
      expect(annotationsFacadeStub.clearSelectedAnnotations).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should call deleteAnnotationGroupById on AnnotationsFacade when called with an id', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.deleteAnnotationGroupById('1');

      expect(annotationsFacadeStub.deleteAnnotationGroupById).toHaveBeenCalledWith('1');
      expect(annotationsFacadeStub.deleteAnnotationGroupById).toHaveBeenCalledTimes(1);
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call unlinkTakeoffs on AnnotationsFacade when called with unlink takeoff ids', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.unlinkTakeoffs([]);

      expect(annotationsFacadeStub.unlinkTakeoffs).toHaveBeenCalledWith([]);
      expect(annotationsFacadeStub.unlinkTakeoffs).toHaveBeenCalledTimes(1);
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should call linkAnnotationGroup on AnnotationsFacade when called with group and takeoff ids', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.linkAnnotationGroup('group-1', 'takeoff-1');

      expect(annotationsFacadeStub.linkAnnotationGroup).toHaveBeenCalledWith('group-1', 'takeoff-1');
      expect(annotationsFacadeStub.linkAnnotationGroup).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectedEstimate$', () => {
    it('should return the estimate id and name when selectedEstimate$ is subscribed', () => {
      const estimate = { id: '1', name: 'Estimate 1' };
      jest.spyOn(estimatesFacadeStub, 'selectedEstimate$', 'get').mockReturnValue(of(<any>estimate));
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      const result: { id: string; name: string }[] = [];
      subject.selectedEstimate$.subscribe((res) => result.push(res));

      expect(result.length).toBe(1);
      expect(result[0]).toEqual({ id: '1', name: 'Estimate 1' });
    });
  });

  describe('getAnnotationGroupQuantities', () => {
    it('should return empty object when annotationGroup is undefined', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      const qtys = subject.getAnnotationGroupQuantities(undefined);

      expect(qtys.count).toBeUndefined();
      expect(qtys.length).toBeUndefined();
      expect(qtys.area).toBeUndefined();
    });

    it('should return count, length, and area with US units when annotationGroup has annotations', () => {
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
      const annotation = { id: '1', area: 3, length: 2 } as Annotation;
      const annotationGroup = { id: '1', annotations: [annotation] } as AnnotationGroup;

      const qtys = subject.getAnnotationGroupQuantities(annotationGroup);

      expect(qtys.count).toBeDefined();
      expect(qtys.length).toBeDefined();
      expect(qtys.area).toBeDefined();
      expect(qtys.count.value).toBe(0);
      expect(qtys.count.unit).toBe('each');
      expect(qtys.length.value).toBe(2);
      expect(qtys.length.unit).toBe('ft');
      expect(qtys.area.value).toBe(3);
      expect(qtys.area.unit).toBe('sqft');
    });
  });
});
