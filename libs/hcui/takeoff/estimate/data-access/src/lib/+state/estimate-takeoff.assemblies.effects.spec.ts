import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffAssembliesEffects } from './estimate-takeoff.assemblies.effects';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';

describe('EstimateTakeoffAssembliesEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      createAssembly() {
        return EMPTY;
      }
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        EstimateTakeoffAssembliesEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
    expect(effect).toBeTruthy();
  });

  describe('createAssembly$', () => {
    it('should call createAssembly() service method and dispatch createAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy =  jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createAssembly({ assembly }));
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      const emits = [];
      effect.createAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createAssemblySuccess({ item: assembly }));

      expect(serviceSpy).toHaveBeenCalledWith(assembly);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const estimateLineItem: EstimateLineItem = <any>{ id: '12313', isAssembly: true };
      actions$.next(EstimateTakeoffActions.createAssembly({ assembly: estimateLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: '500 Server error', status: 500 };
      const serviceSpy =  jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy =  jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const estimateLineItem: EstimateLineItem = { id: '12313', isAssembly: true } as EstimateLineItem;
      actions$.next(EstimateTakeoffActions.createAssembly({ assembly: estimateLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 409 };
      const serviceSpy = jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  describe('editAssembly$', () => {
    it('should call editAssembly() service method and dispatch editAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'editAssembly').mockReturnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const editToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.editAssembly({ assembly }));
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      const emits = [];
      effect.editAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.editAssemblySuccess({ assembly }));

      expect(serviceSpy).toHaveBeenCalledWith(assembly);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(editToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.editAssembly()', () => {
      const estimateLineItem: EstimateLineItem = { id: '12313', isAssembly: true } as EstimateLineItem;
      actions$.next(EstimateTakeoffActions.editAssembly({ assembly: estimateLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: '500 Server error', status: 500 };
      const serviceSpy = jest.spyOn(estimateItemService, 'editAssembly').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const editToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.editAssembly$.subscribe((result) => {
        expect(editToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.editAssembly()', () => {
      const estimateLineItem: EstimateLineItem = { id: '12313', isAssembly: true } as EstimateLineItem;
      actions$.next(EstimateTakeoffActions.editAssembly({ assembly: estimateLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 409 };
      const serviceSpy = jest.spyOn(estimateItemService, 'editAssembly').mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.editAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  describe('duplicateAssembly$', () => {
    it('should call duplicateAssembly() service method and dispatch duplicateAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'duplicateAssembly').mockReturnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.duplicateAssembly({ assembly }));
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      const emits = [];
      effect.duplicateAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.duplicateAssemblySuccess({ assembly }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.duplicateAssembly()', () => {
      actions$.next(
        EstimateTakeoffActions.duplicateAssembly({ assembly: <EstimateLineItem>{ id: '12313', isAssembly: true } })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      jest.spyOn(estimateItemService, 'duplicateAssembly').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.duplicateAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });
});
