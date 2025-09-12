import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TakeoffOrchestratorCommands } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';
import { TypicalsEffects } from './typicals.effects';

describe('TypicalsEffects', () => {
  let actions$: Observable<any>;
  let effects: TypicalsEffects;
  let featureFlagsApi: FeatureFlagsApi;

  let typicalsServiceStub: TypicalsService = <any>{
    createTypical() {},
    checkIsExistingTypical() {},
    editTypical() {},
    getTypicalDefinition() {},
    addItemsToTypical() {},
  };

  let toastServiceStub: MepToastService = <any>{
    success() {},
    error() {},
  };

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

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
        TypicalsEffects,
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: MepToastService, useValue: toastServiceStub },
        provideMockActions(() => actions$),
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });

    jest.clearAllMocks();
  });

  it('should be created', () => {
    effects = TestBed.inject(TypicalsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createTypical$', () => {
    it('should call createTypical() method and dispatch typicalCreateSuccess action when service result is Ok', () => {
      actions$ = of(TypicalsActions.createTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'createTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.createTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.createTypicalSuccess({ response: true }));
    });

    it('should call createTypical() method and dispatch typicalError action when service result is not Ok on create', () => {
      actions$ = of(TypicalsActions.createTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'createTypical').mockReturnValue(of(false));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.createTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.typicalError());
    });

    it('createTypical should return a failure action on error', () => {
      const action = TypicalsActions.createTypical({ typicalData: { estimateId: '123', name: 'Sample Name' } });
      const error = new Error('Error');
      const outcome = TypicalsActions.typicalError();
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      const typicalsServiceStub = TestBed.inject(TypicalsService);
      typicalsServiceStub.createTypical = jest.fn(() => cold('#', {}, error));

      effects = TestBed.inject(TypicalsEffects);

      expect(effects.createTypical$).toBeObservable(expected);
    });
  });

  [
    { name: 'createTypicalSuccess', action: TypicalsActions.createTypicalSuccess },
    { name: 'editTypicalSuccess', action: TypicalsActions.editTypicalSuccess },
    { name: 'addItemsToTypicalSuccess', action: TypicalsActions.addItemsToTypicalSuccess },
  ].forEach((testCase) => {
    it(`should show success toast message on ${testCase.name} action`, () => {
      actions$ = of(testCase.action);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const resultData: any = [];
      effects.saveTypicalSuccess$.subscribe((result) => resultData.push(result));

      expect(toastService.success).toHaveBeenCalled();
      expect(resultData[0]).not.toBeNull();
    });
  });

  [true, false].forEach((testCase) => {
    it(`should call checkIsExistingTypical() method and dispatch isExistingTypical action when service result is ${testCase}`, () => {
      actions$ = of(TypicalsActions.checkIsExistingTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'checkIsExistingTypical').mockReturnValue(of(testCase));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.checkIsExistingTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalled();
      expect(resultData[0]).toEqual(TypicalsActions.isExistingTypical({ typicalItemExists: testCase }));
    });
  });

  it('checkIsExistingTypical should return a failure action on error', () => {
    const action = TypicalsActions.checkIsExistingTypical({ typicalData: { estimateId: '123', name: 'Sample Name' } });
    const error = new Error('Error');
    const outcome = TypicalsActions.typicalError();
    const expected = cold('b', { b: outcome });

    actions$ = hot('a', { a: action });
    const typicalsServiceStub = TestBed.inject(TypicalsService);
    typicalsServiceStub.checkIsExistingTypical = jest.fn(() => cold('#', {}, error));

    effects = TestBed.inject(TypicalsEffects);

    expect(effects.checkIsExistingTypical$).toBeObservable(expected);
  });

  describe('editTypicals$', () => {
    it('should call editTypical() method and dispatch typicalEditSuccess action when service result is Ok on edit and deletedLineItemIdsWithLinkedAnnotations is not valid and TruEst_DEV_FaultToleranceUpdate FF is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_FaultToleranceUpdate') {
          return signal(false);
        }
      });

      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
      const deletedLineItemIdsWithLinkedAnnotations = [];
      const annotationGroupIdsToDelete = [];
      const estimateId = '123';
      actions$ = of(
        TypicalsActions.editTypical({
          typicalData,
          deletedLineItemIdsWithLinkedAnnotations,
          annotationGroupIdsToDelete,
          estimateId,
        })
      );

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.editTypicalSuccess({ typicalHeaderId: '111' }));
    });

    it('should call editTypical() method and dispatch deleteAnnotationGroupsByItemIdsFromTypical action when service result is Ok and deletedLineItemIdsWithLinkedAnnotations is valid and TruEst_DEV_FaultToleranceUpdate FF is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_FaultToleranceUpdate') {
          return signal(false);
        }
      });

      const typicalHeaderId = '111';
      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: typicalHeaderId, typicalHeaderName: 'typi' };
      const deletedLineItemIdsWithLinkedAnnotations = ['1', '2', '3'];
      const annotationGroupIdsToDelete = ['g1', 'g2', 'g3'];
      const estimateId = '123';
      actions$ = of(
        TypicalsActions.editTypical({
          typicalData,
          deletedLineItemIdsWithLinkedAnnotations,
          annotationGroupIdsToDelete,
          estimateId,
        })
      );

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(['1', '2', '3'], typicalHeaderId));
    });

    it('should call editTypical() method and dispatch typicalError action when service result is not Ok on edit and TruEst_DEV_FaultToleranceUpdate FF is false', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_FaultToleranceUpdate') {
          return signal(false);
        }
      });

      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
      const deletedLineItemIdsWithLinkedAnnotations = [];
      const annotationGroupIdsToDelete = [];
      const estimateId = '123';
      actions$ = of(
        TypicalsActions.editTypical({
          typicalData,
          deletedLineItemIdsWithLinkedAnnotations,
          annotationGroupIdsToDelete,
          estimateId,
        })
      );

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(false));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.typicalError());
    });

    it('editTypical should return a failure action on error', () => {
      const action = TypicalsActions.editTypical({
        typicalData: <TypicalDefinition>{ typicalHeaderId: 'typicalHeaderId', typicalHeaderName: 'edit typical' },
        deletedLineItemIdsWithLinkedAnnotations: ['1', '2', '3'],
        annotationGroupIdsToDelete: ['g1', 'g2', 'g3'],
        estimateId: '123',
      });
      const error = new Error('Error');
      const outcome = TypicalsActions.typicalError();
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      const typicalsServiceStub = TestBed.inject(TypicalsService);
      typicalsServiceStub.editTypical = jest.fn(() => cold('#', {}, error));

      effects = TestBed.inject(TypicalsEffects);

      expect(effects.editTypical$).toBeObservable(expected);
    });

    it('should dispatch TakeoffOrchestratorCommands.editTypical() action when TruEst_DEV_FaultToleranceUpdate FF is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_FaultToleranceUpdate') {
          return signal(true);
        }
      });

      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
      const deletedLineItemIdsWithLinkedAnnotations = ['1', '2', '3'];
      const annotationGroupIdsToDelete = ['g1', 'g2', 'g3'];
      const estimateId = '123';
      actions$ = of(
        TypicalsActions.editTypical({
          typicalData,
          deletedLineItemIdsWithLinkedAnnotations,
          annotationGroupIdsToDelete,
          estimateId,
        })
      );

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical');

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).not.toHaveBeenCalled();
      expect(resultData[0]).toEqual(
        TakeoffOrchestratorCommands.editTypical({
          editTypicalRequest: {
            estimateId: estimateId,
            editTypicalData: typicalData,
            annotationGroupIdsToDelete: annotationGroupIdsToDelete,
          },
        })
      );
    });
  });

  describe('deleteTypicalLinkedAnnotationSuccess$', () => {
    it('should dispatch editTypicalSuccess when receiving deleteAnnotationGroupsByItemIdsFromTypicalSuccess', () => {
      const typicalHeaderId = 'typicalHeaderId';
      actions$ = hot('-a-', {
        a: AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(['1', '2', '3'], typicalHeaderId),
      });

      const expected = cold('-b-', {
        b: TypicalsActions.editTypicalSuccess({ typicalHeaderId: typicalHeaderId }),
      });

      effects = TestBed.inject(TypicalsEffects);
      expect(effects.deleteTypicalLinkedAnnotationSuccess$).toBeObservable(expected);
    });
  });

  describe('deleteTypicalLinkedAnnotationError$', () => {
    it('should dispatch typicalError when receiving deleteAnnotationGroupsByItemIdsFromTypicalError', () => {
      actions$ = hot('-a-', {
        a: AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalError(),
      });

      const expected = cold('-b-', {
        b: TypicalsActions.typicalError(),
      });

      effects = TestBed.inject(TypicalsEffects);
      expect(effects.deleteTypicalLinkedAnnotationError$).toBeObservable(expected);
    });
  });

  it(`should show error toast message on typicalError action`, () => {
    actions$ = of(TypicalsActions.typicalError);

    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'error');

    const resultData: any = [];
    effects.typicalError$.subscribe((result) => resultData.push(result));

    expect(toastService.error).toHaveBeenCalled();
    expect(resultData[0]).not.toBeNull();
  });

  describe('addItemsToTypical$', () => {
    it('should call addItemsToTypical() method and dispatch addItemsToTypicalSuccess action when service result is Ok', () => {
      actions$ = of(
        TypicalsActions.addItemsToTypical({ typicalInfo: { typicalHeaderId: '111', typicalDefinitionIds: ['1', '2'] } })
      );

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'addItemsToTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.addItemsToTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.addItemsToTypicalSuccess({ typicalHeaderId: '111' }));
    });

    it('should return a failure action on error', () => {
      const action = TypicalsActions.addItemsToTypical({
        typicalInfo: { typicalHeaderId: '123', typicalDefinitionIds: ['1', '2'] },
      });
      const error = new Error('Error');
      const outcome = TypicalsActions.typicalError();
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      const typicalsServiceStub = TestBed.inject(TypicalsService);
      typicalsServiceStub.addItemsToTypical = jest.fn(() => cold('#', {}, error));

      effects = TestBed.inject(TypicalsEffects);

      expect(effects.addItemsToTypical$).toBeObservable(expected);
    });
  });

  describe('getTypicalDefinition$', () => {
    it('should dispatch getTypicalDefinitionSuccess action when service result is Ok', () => {
      actions$ = of(TypicalsActions.getTypicalDefinition({ estimateId: '123', typicalHeaderId: '456' }));

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const response = {
        typicalHeaderId: '10',
        items: [],
        tags: [],
        typicalHeaderName: 'Header',
        categoryId: '1',
        categoryName: 'Category',
      };
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'getTypicalDefinition').mockReturnValue(of(response));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.getTypicalDefinition$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.getTypicalDefinitionSuccess({ response }));
    });
  });
});
