import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Annotation, AnnotationGroup, AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';

describe('GraphicalTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  const estimateTakeoffFacadeStub = {
    createEstimateLineItem(item){},
    deleteEstimateLineItem(itemId: string) {},
    selectedEstimateLineItem$: of(),
    isEstimateItemCreated$: of(),
    isEstimateItemError$: of(),
    updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
    isEstimateItemQuantityUpdated$: of(false),
  };

  const annotationsFacade = {
    currentAnnotation$: of(),
    deleteAnnotationGroupByEstimateLineItemId(item){},
    get flattenedAnnotations$() { return of({objects:[{id: "1234"}]});},
    get annotationGroups$() { return of({objects:[{id: "1234"}]});},
    persistAnnotation(item){},
    updateAnnotationGroup(annotationGroup: any){},
    isAnnotationGroupUpdated$: of(false),
    isAnnotationGroupError$: of(false),
    deleteAnnotationGroupById(){}

  };

  const annotationsService = {
    saveAnnotationGroup(item){},
    updateAnnotationsOnScaleChange(drawingId, scaleMultiplier){}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        GraphicalTakeoffEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        provideMockActions(() => actions$), 
        provideMockStore()],
    });

    effects = TestBed.get(GraphicalTakeoffEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(GraphicalTakeoffEffects);
    expect(effects).toBeTruthy();
  });

  describe('saveAnnotations$', () => {
    it('should call annotations service when committing a line item', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotationsService = TestBed.inject(AnnotationsService);
  
      estimateTakeoffFacade.isEstimateItemError$ = hot(        'b', { b: false });
      estimateTakeoffFacade.isEstimateItemCreated$ = hot(      'a', { a: true });
      annotationsFacade.currentAnnotation$ = hot(              'a', { a: <AnnotationGroup> {id: '1', annotations: [<Annotation>{ id:'123', type:'circle' }]} });
  
      spyOn(annotationsFacade, 'persistAnnotation').and.returnValue();
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(<AnnotationGroup>{id:'1', annotations:[<Annotation>{ id:'123', type:'circle' }] }));
  

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.saveAnnotations(),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);

      expect(effects.saveAnnotations$).toBeObservable(
        hot('(a)', {
          a: GraphicalTakeoffActions.saveAnnotationsSuccess({
            data: true
          }),
        })
      );
  
      expect(annotationsService.saveAnnotationGroup).toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).toHaveBeenCalled();
    });
  });
  //end describe saveAnnotations$


});
