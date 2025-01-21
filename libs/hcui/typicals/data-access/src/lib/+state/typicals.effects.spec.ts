import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';
import { TypicalsEffects } from './typicals.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { cold, hot } from 'jasmine-marbles';
import { TypicalDefinition } from '@hcworkspace/hcui/typicals/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { MockService } from 'ng-mocks';

describe('TypicalsEffects', () => {
  let actions$: Observable<any>;
  let effects: TypicalsEffects;

  const logsFacadeStub = <any>{
    saveLog() {},
  };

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

  let annotationsApiStub = MockService(AnnotationsApi, {
    isAnnotationGroupsDeleted$: new BehaviorSubject<boolean>(false),
    isAnnotationGroupsError$: new BehaviorSubject<boolean>(false),

  });

  beforeEach(() => {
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
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: MepToastService, useValue: toastServiceStub },
        { provide: AnnotationsApi, useFactory: () => annotationsApiStub },
        provideMockActions(() => actions$),
      ],
    });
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

      expect(serviceSpy).toHaveBeenCalledTimes(2);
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
    it('should call editTypical() method and dispatch typicalEditSuccess action when service result is Ok on edit and annotationGroupIdsToDelete is not valid', () => {
      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
      const annotationGroupIdsToDelete = [];
      actions$ = of(TypicalsActions.editTypical({ typicalData, annotationGroupIdsToDelete }));

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.editTypicalSuccess({ response: true }));
    });

    it('should call editTypical() method and dispatch deleteTypicalLinkedAnnotation action when service result is Ok and annotationGroupIdsToDelete is valid', () => {
      const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
      const annotationGroupIdsToDelete = ['1', '2', '3'];
      actions$ = of(TypicalsActions.editTypical({ typicalData, annotationGroupIdsToDelete }));

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(2);
      expect(resultData[0]).toEqual(
        TypicalsActions.deleteTypicalLinkedAnnotation({ annotationGroupIdsToDelete: ['1', '2', '3'] })
      );
    });

    it('should call editTypical() method and dispatch typicalError action when service result is not Ok on edit', () => {
      actions$ = of(TypicalsActions.editTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'editTypical').mockReturnValue(of(false));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.editTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(3);
      expect(resultData[0]).toEqual(TypicalsActions.typicalError());
    });

    it('editTypical should return a failure action on error', () => {
      const action = TypicalsActions.editTypical({
        typicalData: <TypicalDefinition>{ typicalHeaderId: 'typicalHeaderId', typicalHeaderName: 'edit typical' },
        annotationGroupIdsToDelete: ['1', '2', '3'],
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
  });

  describe('deleteTypicalLinkedAnnotation$', () => {
    it('should dispatch editTypicalSuccess when annotation groups are deleted', () => {
      const isAnnotationGroupsDeleted$ = annotationsApiStub.isAnnotationGroupsDeleted$ as BehaviorSubject<boolean>;
      const isAnnotationGroupsError$ = annotationsApiStub.isAnnotationGroupsError$ as BehaviorSubject<boolean>;
      isAnnotationGroupsDeleted$.next(true);
      isAnnotationGroupsError$.next(false);

      const action = TypicalsActions.deleteTypicalLinkedAnnotation({ annotationGroupIdsToDelete: ['id1', 'id2'] });
      const expected = TypicalsActions.editTypicalSuccess({ response: true });

      actions$ = hot('-a-', { a: action });
      const expected$ = cold('-b-', { b: expected });

      expect(effects.deleteTypicalLinkedAnnotation$).toBeObservable(expected$);
    });

    it('should dispatch typicalError when there is an error deleting annotation groups', () => {
      const isAnnotationGroupsDeleted$ = annotationsApiStub.isAnnotationGroupsDeleted$ as BehaviorSubject<boolean>;
      const isAnnotationGroupsError$ = annotationsApiStub.isAnnotationGroupsError$ as BehaviorSubject<boolean>;
      isAnnotationGroupsDeleted$.next(false);
      isAnnotationGroupsError$.next(true);

      const action = TypicalsActions.deleteTypicalLinkedAnnotation({ annotationGroupIdsToDelete: ['id1', 'id2'] });
      const expected = TypicalsActions.typicalError();

      actions$ = hot('-a-', { a: action });
      const expected$ = cold('-b-', { b: expected });

      expect(effects.deleteTypicalLinkedAnnotation$).toBeObservable(expected$);
    });

    it('should dispatch typicalError when there is a catchError', () => {
      const isAnnotationGroupsDeleted$ = annotationsApiStub.isAnnotationGroupsDeleted$ as BehaviorSubject<boolean>;
      const isAnnotationGroupsError$ = annotationsApiStub.isAnnotationGroupsError$ as BehaviorSubject<boolean>;
      isAnnotationGroupsDeleted$.error(new Error('Test error'));
      isAnnotationGroupsError$.next(false);

      const action = TypicalsActions.deleteTypicalLinkedAnnotation({ annotationGroupIdsToDelete: ['id1', 'id2'] });
      const expected = TypicalsActions.typicalError();

      actions$ = hot('-a-', { a: action });
      const expected$ = cold('-(b|)', { b: expected });

      expect(effects.deleteTypicalLinkedAnnotation$).toBeObservable(expected$);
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
      actions$ = of(TypicalsActions.addItemsToTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'addItemsToTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.addItemsToTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.addItemsToTypicalSuccess({ response: true }));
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
