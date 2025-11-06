import { TestBed } from '@angular/core/testing';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';

import { CableEffects } from './cable.effects';
import { CableFacade } from './cable.facade';
import { CableService } from '../services/cable.services';
import * as CableActions from './cable.actions';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';
import { TranslocoTestingModule } from '@jsverse/transloco'
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { AllowanceType, CableEntity, CableLength, ViewCable } from './cable.models';

function createCableFacade(options: { isInGround?: boolean } = {}): Partial<CableFacade> {
  return {
    fetchedCable$: of({
      id: 'cable-id',
      inGroundProperties: { depthOfLay: 0.5 },
      cableType: { id: 406665078 },
      installationMethod: { id: 46 },
      connectionType: 1,
      size: { id: 5, isAuto: true },
      cableThermalSettings: { temperature: 55 },
      cableLength: { length: 10 },
    } as ViewCable),
    regulation$: of(8),
    fetchedProjectId$: of('project-id'),
    fetchedCableId$: of('cable-id'),
    fetchedCableThermalSettingsOptions$: of({ isInGround: options.isInGround ?? false }),
    };
  }

describe('CableEffects', () => {
  let actions$: Observable<any>;
  let effects: CableEffects;
  let cableService: jest.Mocked<CableService>;
  let applyService: jest.Mocked<ApplyStateService>;
  let cableFacade: Partial<CableFacade>;
  let isInGround = false;

  beforeEach(() => {
    cableService = {
      getCableOptionsWithCurrentState: jest.fn(),
      getCalculatedCd: jest.fn(),
      getCalculatedCa: jest.fn(),
      getCalculatedCtg: jest.fn(),
    } as unknown as jest.Mocked<CableService>;

    applyService = { applyAfterChangeState: false } as unknown as jest.Mocked<ApplyStateService>;

    cableFacade = {
      fetchedCable$: of({
        id: 'cable-id',
        inGroundProperties: { depthOfLay: 0.5 },
        cableType: { id: 406665078 },
        installationMethod: { id: 46 },
        connectionType: 1,
        size: { id: 5, isAuto: true },
        cableThermalSettings: { temperature: 55 },
        cableLength: { length: 10 },
      } as ViewCable),
      regulation$: of(8),
      fetchedProjectId$: of('project-id'),
      fetchedCableId$: of('cable-id'),
      fetchedCableThermalSettingsOptions$: of({ isInGround: false }),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule
        ,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: [languageEnglish],
            defaultLang: languageEnglish,   }
        })
      ],
      providers: [
        CableEffects,
        provideMockActions(() => actions$),
        CableDataAccessConfig,
        provideMockStore(),
        { provide: CableFacade, useFactory: () => createCableFacade({ isInGround: false }) },
        { provide: CableService, useValue: cableService },
        { provide: ApplyStateService, useValue: applyService },
      ],
    });

    effects = TestBed.inject(CableEffects);
  });

  it('should create', () => {
    expect(effects).toBeDefined();
  });

  describe('getCableOptionsWithCurrentState$', () => {
    it('should dispatch updateCableOptionsSuccess when service returns successfully and applyAfterChangeState is false', () => {
      const action = CableActions.updateCableOptions({ projectId: 'project-id', cableId: 'cable-id', cable: {} as ViewCable });
      const response = {} as CableEntity;
      const outcome = CableActions.updateCableOptionsSuccess({ cable: response });
      const expected = cold('a', { a: outcome });

      actions$ = hot('a', { a: action });
      cableService.getCableOptionsWithCurrentState.mockReturnValue(cold('a', { a: response }));
      applyService.applyAfterChangeState = false;

      expect(effects.getCableOptionsWithCurrentState$).toBeObservable(expected);
    });

    it('should dispatch updateCableOptionsSuccess and applyCableChanges when applyAfterChangeState is true', () => {
      const action = CableActions.updateCableOptions({ projectId: 'project-id', cableId: 'cable-id', cable: {} as ViewCable });
      const response = {} as CableEntity;
      const outcome1 = CableActions.updateCableOptionsSuccess({ cable: response });
      const outcome2 = CableActions.applyCableChanges({ projectId: 'project-id', cableId: 'cable-id', cable: {} as ViewCable });
      const expected = cold('(ab)', { a: outcome1, b: outcome2 });

      actions$ = hot('a', { a: action });
      cableService.getCableOptionsWithCurrentState.mockReturnValue(cold('a', { a: response }));
      applyService.applyAfterChangeState = true;

      expect(effects.getCableOptionsWithCurrentState$).toBeObservable(expected);
      expect(applyService.applyAfterChangeState).toBe(false);
    });

    it('should dispatch updateCableOptionsFailure when service throws error', () => {
      const action = CableActions.updateCableOptions({ projectId: 'project-id', cableId: 'cable-id', cable: {} as ViewCable });
      const error = new Error('fail');
      const outcome = CableActions.updateCableOptionsFailure({ error });
      const expected = cold('a', { a: outcome });

      actions$ = hot('a', { a: action });
      cableService.getCableOptionsWithCurrentState.mockReturnValue(cold('#', {}, error));
      applyService.applyAfterChangeState = false;

      expect(effects.getCableOptionsWithCurrentState$).toBeObservable(expected);
    });
  });

  describe('getCalculatedCd$', () => {
    it('should dispatch getCalculatedCdSuccess when service returns successfully and applyAfterChangeState is false', () => {
      const action = CableActions.getCalculatedCd();
      const response = 42;
      const outcome = CableActions.getCalculatedCdSuccess({ calculatedCd: response });
      const expected = cold('a', { a: outcome });

      actions$ = hot('a', { a: action });
      cableService.getCalculatedCd.mockReturnValue(cold('a', { a: response }));
      applyService.applyAfterChangeState = false;

      expect(effects.getCalculatedCd$).toBeObservable(expected);
    });

    it('should dispatch getCalculatedCdSuccess and applyCableChanges when applyAfterChangeState is true', () => {
      const action = CableActions.getCalculatedCd();
      const response = 1.02;
      const cable = {
        id: 'cable-id',
        inGroundProperties: { depthOfLay: 0.5 },
        cableType: { id: 406665078 },
        installationMethod: { id: 46 },
        connectionType: 1,
        size: { id: 5, isAuto: true },
        cableThermalSettings: { temperature: 55 },
        cableLength: { length: 10 },
      } as ViewCable;
      cableFacade.fetchedCable$ = of(cable);

      const outcome1 = CableActions.getCalculatedCdSuccess({ calculatedCd: response });
      const outcome2 = CableActions.applyCableChanges({
        projectId: 'project-id',
        cableId: 'cable-id',
        cable: {
          ...cable,
          inGroundProperties: {
            ...cable.inGroundProperties,
            depthOfLay: 0.5,
          },
        },
      });
      const expected = cold('(ab)', { a: outcome1, b: outcome2 });

      effects = TestBed.inject(CableEffects);

      actions$ = hot('a', { a: action });
      cableService.getCalculatedCd.mockReturnValue(cold('a', { a: response }));
      applyService.applyAfterChangeState = true;

      expect(effects.getCalculatedCd$).toBeObservable(expected);
      expect(applyService.applyAfterChangeState).toBe(false);
    });

    it('should dispatch getCalculatedCdFailure when service throws error', () => {
      const action = CableActions.getCalculatedCd();
      const error = { message: 'fail', error: { errors: ['some error'] } };
      const outcome = CableActions.getCalculatedCdFailure({ error });
      const expected = cold('a', { a: outcome });

      actions$ = hot('a', { a: action });
      cableService.getCalculatedCd.mockReturnValue(cold('#', {}, error));
      applyService.applyAfterChangeState = false;

      expect(effects.getCalculatedCd$).toBeObservable(expected);
    });
  });

  describe('getCalculatedCa$', () => {
     it('should dispatch getCalculatedCaSuccess when service returns successfully and applyAfterChangeState is false', () => {
       const action = CableActions.getCalculatedCa();
       const response = 21.5;
       const outcome = CableActions.getCalculatedCaSuccess({ calculatedCa: response });
       const expected = cold('a', { a: outcome })
       actions$ = hot('a', { a: action });
       cableService.getCalculatedCa.mockReturnValue(cold('a', { a: response }));
       applyService.applyAfterChangeState = false;
       expect(effects.getCalculatedCa$).toBeObservable(expected);
     });

     it('should dispatch getCalculatedCaSuccess and applyCableChanges when applyAfterChangeState is true', () => {
       const action = CableActions.getCalculatedCa();
       const response = 33.7;
       const cable = {
        id: 'cable-id',
        inGroundProperties: { depthOfLay: 0.5 },
        cableType: { id: 406665078 },
        installationMethod: { id: 46 },
        connectionType: 1,
        size: { id: 5, isAuto: true },
        cableThermalSettings: { temperature: 55 },
        cableLength: { length: 10 },
       } as ViewCable;

       const outcome1 = CableActions.getCalculatedCaSuccess({ calculatedCa: response });
       const outcome2 = CableActions.applyCableChanges({
         projectId: 'project-id',
         cableId: 'cable-id',
         cable: {
           ...cable,
           cableThermalSettings: {
             ...cable.cableThermalSettings,
             temperature: cable.cableThermalSettings.temperature,
           },
         },
       });
       const expected = cold('(ab)', { a: outcome1, b: outcome2 });
       actions$ = hot('a', { a: action });
       cableService.getCalculatedCa.mockReturnValue(cold('a', { a: response }));
       applyService.applyAfterChangeState = true
       expect(effects.getCalculatedCa$).toBeObservable(expected);
       expect(applyService.applyAfterChangeState).toBe(false);
     });

     it('should dispatch getCalculatedCaFailure when service throws error', () => {
       const action = CableActions.getCalculatedCa();
       const error = { message: 'fail', error: { errors: ['some error'] } };
       const outcome = CableActions.getCalculatedCaFailure({ error });
       const expected = cold('a', { a: outcome })

       actions$ = hot('a', { a: action });
       cableService.getCalculatedCa.mockReturnValue(cold('#', {}, error));
       applyService.applyAfterChangeState = false

       expect(effects.getCalculatedCa$).toBeObservable(expected);
     })

     it('should dispatch getCalculatedCaSuccess and applyCableChanges using getCalculatedCtg when isInGround is true', () => {

      isInGround = true;
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
      imports: [HttpClientModule,
      TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: [languageEnglish],
          defaultLang: languageEnglish,
        }
      })
      ],
      providers: [
        CableEffects,
        provideMockActions(() => actions$),
        CableDataAccessConfig,
        provideMockStore(),
        { provide: CableFacade, useFactory: () => createCableFacade({ isInGround }) },
        { provide: CableService, useValue: cableService },
        { provide: ApplyStateService, useValue: applyService },
      ],
      });
      effects = TestBed.inject(CableEffects);

       const action = CableActions.getCalculatedCa();
       const response = 99.9;
       const cable = {
        id: 'cable-id',
        inGroundProperties: { depthOfLay: 0.5 },
        cableType: { id: 406665078 },
        installationMethod: { id: 46 },
        connectionType: 1,
        size: { id: 5, isAuto: true },
        cableThermalSettings: { temperature: 55 },
        cableLength: { length: 10 },
       } as ViewCable;

       const outcome1 = CableActions.getCalculatedCaSuccess({ calculatedCa: response });
       const outcome2 = CableActions.applyCableChanges({
         projectId: 'project-id',
         cableId: 'cable-id',
         cable: {
           ...cable,
           cableThermalSettings: {
             ...cable.cableThermalSettings,
             temperature: cable.cableThermalSettings.temperature,
           },
         },
       });
       const expected = cold('(ab)', { a: outcome1, b: outcome2 });
       actions$ = hot('a', { a: action });

       cableService.getCalculatedCtg.mockReturnValue(cold('a', { a: response }));
       applyService.applyAfterChangeState = true;

       expect(effects.getCalculatedCa$).toBeObservable(expected);
       expect(applyService.applyAfterChangeState).toBe(false);
     });

     it('should dispatch getCalculatedCaFailure when getCalculatedCtg throws error', () => {

      isInGround = true;
      TestBed.resetTestingModule();  
      TestBed.configureTestingModule({
      imports: [HttpClientModule,
      TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: [languageEnglish],
          defaultLang: languageEnglish,
        }
      })
      ],
      providers: [
        CableEffects,
        provideMockActions(() => actions$),
        CableDataAccessConfig,
        provideMockStore(),
        { provide: CableFacade, useFactory: () => createCableFacade({ isInGround }) },
        { provide: CableService, useValue: cableService },
        { provide: ApplyStateService, useValue: applyService },
      ],
      });
      effects = TestBed.inject(CableEffects);

       const action = CableActions.getCalculatedCa();
       const error = { message: 'fail', error: { errors: ['ctg error'] } };
       const expected = cold('a', { a: CableActions.getCalculatedCaFailure({ error }) });
       actions$ = hot('a', { a: action });
       cableService.getCalculatedCtg.mockReturnValue(cold('#', {}, error));
       applyService.applyAfterChangeState = false;
       expect(effects.getCalculatedCa$).toBeObservable(expected);
     });
  });

  describe('callCableActionsUpdateCableOptions$', () => {
    it('should dispatch updateCableOptions when setCableLength is dispatched', () => {
      const cable = {
        id: 'cable-id',
        inGroundProperties: { depthOfLay: 0.5 },
        cableType: { id: 406665078 },
        installationMethod: { id: 46 },
        connectionType: 1,
        size: { id: 5, isAuto: true },
        cableThermalSettings: { temperature: 55 },
        cableLength: { length: 10 },
      } as ViewCable;
      const cableLength: CableLength = {
        length: 10,
        distance: 0,
        overrideDesignAllowance: 0,
        overrideDesignAllowanceType: AllowanceType.Meters,
        shouldOverrideDesignAllowance: false
      };
      const action = CableActions.setCableLength({ cableLength: cableLength });
      const expected = CableActions.updateCableOptions({
        projectId: 'project-id',
        cableId: 'cable-id',
        cable,
      });

      actions$ = hot('a', { a: action });

      expect(effects.callCableActionsUpdateCableOptions$).toBeObservable(cold('a', { a: expected }));
    });
  });
});
