import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade, linkAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EcuiGraphicalTakeoffStateService } from './ecui-graphical-takeoff-state.service';

import { TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { Annotation, AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';

describe('GraphicalTakeoffStateService', () => {
  beforeEach(() => {
    const annotationsFacade = {
      cancelTakeoff() {},
      saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]) {},
      saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup) {},
      clearSelectedAnnotationGroup() {},
      toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean) {},
      clearSelectedAnnotationIds() {},
      deleteAnnotationGroupById(id: string) {},
      unlinkTakeoffs() {}, 
      linkAnnotationGroup() {}, 
      setSelectedAnnotationGroup() {},
    };

    const estimateItemFacade = {
      get selectedEstimateItem$() {
        return EMPTY;
      },
      selectEstimateItem(estimateItem: EstimateItem) {},
    }

    const estimatesFacade = {
      get seletedEstimate$() {
        return EMPTY;
      },
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EcuiGraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: EstimateItemsFacade, useFactory: () => estimateItemFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('selectedEstimateItem$ should return selected estimate item from estimate items store', () => {
    const estimateItem = { id: '1' } as EstimateItem;
    const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
    spyOnProperty(estimateItemFacade, 'selectedEstimateItem$').and.returnValue(of(estimateItem));
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    const result = [];
    service.selectedEstimateItem$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual({ id: '1' });
  });

  it('should select estimate item', () => {
    const estimateItem = { id: '1' } as EstimateItem;
    const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
    spyOn(estimateItemsFacade, 'selectEstimateItem');
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    service.selectEstimateItem(estimateItem);

    expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
  });

  describe('AnnotationsFacade', () => {
    it('should call the saveAnnotationGroupsByAction on the AnnotationsFacade when saveAnnotationGroupsByAction is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'saveAnnotationGroupsByAction');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.saveAnnotationGroupsByAction(<AnnotationGroupSaveObject[]>[ { annotationGroup: { id: '1'} as AnnotationGroup } ]);

      expect(facadeSpy).toHaveBeenCalledWith([Object({ annotationGroup: Object({ id: '1' }) })]);
    });

    it('should call the saveNonTakeoffAnnotations on the AnnotationsFacade when saveNonTakeoffAnnotations is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'saveNonTakeoffAnnotations');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.saveNonTakeoffAnnotations(<AnnotationGroup>{ id: '1'} );

      expect(facadeSpy).toHaveBeenCalledWith(<AnnotationGroup>{ id: '1' });
    });
    
    it('should call the clearSelectedAnnotationGroup on the AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'clearSelectedAnnotationGroup');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.clearSelectedAnnotationGroup();

      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call the toggleAnnotationDetailsPanel on the AnnotationsFacade when toggleAnnotationDetailsPanel is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'toggleAnnotationDetailsPanel');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.toggleAnnotationDetailsPanel(true);

      expect(facadeSpy).toHaveBeenCalledWith(true);
    });

    it('should call the clearSelectedAnnotationIds on the AnnotationsFacade when clearSelectedAnnotationIds is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'clearSelectedAnnotationIds');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.clearSelectedAnnotationIds();

      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call the deleteAnnotationGroupById on the AnnotationsFacade when deleteAnnotationGroupById is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'deleteAnnotationGroupById');
      const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);

      subject.deleteAnnotationGroupById('1');

      expect(facadeSpy).toHaveBeenCalledWith('1');
    });
  });

  it('selectedEstimate$ should return selected estimate id and name from store', () => {
    const estimate = { id: '1', name: 'Estimate 1' };
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'seletedEstimate$').and.returnValue(of(<any>estimate));
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    const result = [];
    service.selectedEstimate$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(estimate);
  });

  it('coverage', () => {
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);
    const a = { id: "1", area: 3, length: 2} as Annotation;
    const ag = { id: "1", annotations: [a]} as AnnotationGroup;

    service.unlinkTakeoffs([]);
    service.linkAnnotationGroup("1", "2");    
    service.setSelectedAnnotationGroupById("1");
    let count = service.getAnnotationGroupCount(undefined);
    let length = service.getAnnotationGroupLength(undefined);
    let area = service.getAnnotationGroupArea(undefined);
    expect(count).toBeUndefined();
    expect(length).toBeUndefined();
    expect(area).toBeUndefined();

    count = service.getAnnotationGroupCount(ag);
    length = service.getAnnotationGroupLength(ag);
    area = service.getAnnotationGroupArea(ag);
    expect(count).toBeUndefined();
    expect(length).toBe(2);
    expect(area).toBe(3);    
  });  
});
