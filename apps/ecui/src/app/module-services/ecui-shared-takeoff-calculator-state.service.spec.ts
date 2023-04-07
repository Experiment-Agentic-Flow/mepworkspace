import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { of } from 'rxjs';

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub }],
    });
    service = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('AnnotationsFacade', () => {
    it('should call the linkAnnotationGroup on the AnnotationsFacade when linkAnnotationGroup is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'linkAnnotationGroup');
      const subject = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);

      subject.linkAnnotationGroup('g1', 't1');

      expect(facadeSpy).toHaveBeenCalledWith('g1', 't1');
    });

    it('should call the unlinkTakeoffs on the AnnotationsFacade when unlinkTakeoffs is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'unlinkTakeoffs');
      const subject = TestBed.inject(EcuiSharedTakeoffCalculatorStateService);

      subject.unlinkTakeoffs([{ takeoffId: '1' }]);

      expect(facadeSpy).toHaveBeenCalledWith(<UnlinkTakeoffId[]>[{ takeoffId: '1' }]);
    });
  });

  it('coverage', () => {
    const service: EcuiSharedTakeoffCalculatorStateService  = TestBed.inject(EcuiSharedTakeoffCalculatorStateService );
    const a = { id: "1", area: 3, length: 2} as Annotation;
    const ag = { id: "1", annotations: [a]} as AnnotationGroup;

    service.unlinkTakeoffs([]);
    service.linkAnnotationGroup("1", "2");    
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
