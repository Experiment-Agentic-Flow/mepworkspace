import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { IndustryType, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';
import { StylesService } from '../services/styles.service';
import * as StylesActions from './styles.actions';
import { StylesActionTypes } from './styles.actions';
import { StylesEffects } from './styles.effects';
import { StylesFacade } from './styles.facade';

describe('StylesEffects', () => {
  let actions$: Observable<any>;
  let effects: StylesEffects;

  const STYLES_MOCK = [
    {
      id: '132556',
      jobId: 'JOB_ID_MOCK',
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ] as Style[];

  const stylesServiceStub = MockService(StylesService, {
    getCompanyStyles: () => EMPTY,
    getJobStyles: (jobId) => EMPTY,
    createOrReplaceStyle: (style) => EMPTY,
    deleteStyle: (styleId) => EMPTY,
    copyCompanyStylesToJob: (jobId, industry) => EMPTY,
  });

  const stylesFacadeStub = MockService(StylesFacade, {
    selectedStyleId$: of('1234'),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        StylesEffects,
        { provide: StylesService, useFactory: () => stylesServiceStub },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
    effects = TestBed.inject(StylesEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(StylesEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should return an action of stylesEffectsInit type', () => {
      const result = effects.ngrxOnInitEffects();

      expect(result.type).toEqual(StylesActionTypes.stylesEffectsInit);
    });
  });

  describe('loadCompanyStyles$', () => {
    it('should call getCompanyStyles and dispatch the action loadCompanyStylesSuccess()', () => {
      const stylesService = TestBed.inject(StylesService);
      const getCompanyStylesSpy = spyOn(stylesService, 'getCompanyStyles').and.returnValues(<any>of(STYLES_MOCK));

      actions$ = hot('a', { a: StylesActions.loadCompanyStyles() });

      effects = TestBed.inject(StylesEffects);
      expect(effects.loadCompanyStyles$).toBeObservable(
        hot('a', {
          a: StylesActions.loadCompanyStylesSuccess({
            payload: STYLES_MOCK,
          }),
        })
      );
      expect(getCompanyStylesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadCompanyStylesError action when service return result invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      spyOn(stylesService, 'getCompanyStyles').and.returnValue(<any>throwError(''));

      actions$ = hot('a', { a: StylesActions.loadCompanyStyles() });

      effects = TestBed.inject(StylesEffects);
      expect(effects.loadCompanyStyles$).toBeObservable(hot('a', { a: StylesActions.loadCompanyStylesError() }));
    });
  });

  describe('loadJobStyles$', () => {
    it('should call getJobStyles and dispatch the action loadJobStylesSuccess()', () => {
      const stylesService = TestBed.inject(StylesService);
      const getJobsStylesSpy = spyOn(stylesService, 'getJobStyles').and.returnValues(<any>of(STYLES_MOCK));
      const JOB_ID = 'job-id';

      actions$ = hot('a', {
        a: StylesActions.loadJobStyles({ jobId: JOB_ID, industry: DiscriminatorIndustry.Electrical }),
      });

      effects = TestBed.inject(StylesEffects);
      expect(effects.loadJobStyles$).toBeObservable(
        hot('a', {
          a: StylesActions.loadJobStylesSuccess({
            payload: STYLES_MOCK,
            jobId: JOB_ID,
            industry: DiscriminatorIndustry.Electrical,
          }),
        })
      );
      expect(getJobsStylesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadJobStylesError action when service return result invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      spyOn(stylesService, 'getJobStyles').and.returnValue(<any>throwError(''));
      const JOB_ID = 'job-id';

      actions$ = hot('a', {
        a: StylesActions.loadJobStyles({ jobId: JOB_ID, industry: DiscriminatorIndustry.Electrical }),
      });

      expect(effects.loadJobStyles$).toBeObservable(hot('a', { a: StylesActions.loadJobStylesError() }));
    });
  });

  describe('copyCompanyStylesToJob$', () => {
    it('should call copyCompanyStylesToJob and dispatch the action copyCompanyStylesToJobSuccess()', () => {
      const stylesService = TestBed.inject(StylesService);
      const copyCompanyStylesToJobSpy = spyOn(stylesService, 'copyCompanyStylesToJob').and.returnValues(
        <any>of({
          styles: STYLES_MOCK,
          stylesMap: { oldStyleId: 'newStyleId' },
        })
      );
      const JOB_ID = 'job-id';

      actions$ = hot('a', {
        a: StylesActions.copyCompanyStylesToJob({ jobId: JOB_ID, industry: IndustryType.Electrical }),
      });

      effects = TestBed.inject(StylesEffects);
      expect(effects.copyCompanyStylesToJob$).toBeObservable(
        hot('a', {
          a: StylesActions.copyCompanyStylesToJobSuccess({
            styles: STYLES_MOCK,
            stylesMap: { oldStyleId: 'newStyleId' },
          }),
        })
      );
      expect(copyCompanyStylesToJobSpy).toHaveBeenCalled();
    });

    it('should dispatch copyCompanyStylesToJobFailure action when service return result invalid', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const JOB_ID = 'job-id';
      const error = new Error('Failed to update annotation styles');
      const stylesService = TestBed.inject(StylesService);
      spyOn(stylesService, 'copyCompanyStylesToJob').and.callFake(() => {
        return throwError(error);
      });

      const styleEffects = TestBed.inject(StylesEffects);
      let emittedAction;
      styleEffects.copyCompanyStylesToJob$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(StylesActions.copyCompanyStylesToJob({ jobId: JOB_ID, industry: IndustryType.Electrical }));
      tick(2000);

      expect(emittedAction).toEqual(StylesActions.copyCompanyStylesToJobFailure());
    }));
  });

  describe('createCompanyStyle$', () => {
    it('should call createOrReplaceStyle() and dispatch the action createCompanyStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = { name: 'test' } as Style;
      actions$ = hot('a', { a: StylesActions.createCompanyStyle({ style: mockStyle }) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(of(null));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createCompanyStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.createCompanyStyleSuccess({
            style: mockStyle,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createCompanyStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.createCompanyStyle(mockStyle) });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createCompanyStyle$).toBeObservable(hot('a', { a: StylesActions.createCompanyStyleError() }));
    });
  });

  describe('createJobStyle$', () => {
    it('should call createOrReplaceStyle() and dispatch the action createJobStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = { name: 'test' } as Style;
      actions$ = hot('a', { a: StylesActions.createJobStyle({ style: mockStyle }) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(of(null));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createJobStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.createJobStyleSuccess({
            style: mockStyle,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createJobStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.createJobStyle(mockStyle) });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createJobStyle$).toBeObservable(hot('a', { a: StylesActions.createJobStyleError() }));
    });
  });

  describe('editCompanyStyle$', () => {
    it('should call editStyle() and dispatch the action editCompanyStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ style: { name: 'test' } };
      actions$ = hot('a', { a: StylesActions.editCompanyStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>of(true));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editCompanyStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editCompanyStyleSuccess({
            style: mockStyle.style,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call editStyle() and dispatch the action editCompanyStyleError when createOrReplaceStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editCompanyStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editCompanyStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editCompanyStyleError(),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch editCompanyStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editCompanyStyle(mockStyle) });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.editCompanyStyle$).toBeObservable(hot('a', { a: StylesActions.editCompanyStyleError() }));
    });
  });

  describe('editJobStyle$', () => {
    it('should call editStyle() and dispatch the action editJobStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ style: { name: 'test' } };
      actions$ = hot('a', { a: StylesActions.editJobStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>of(true));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editJobStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editJobStyleSuccess({
            style: mockStyle.style,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call editStyle() and dispatch the action editJobStyleError when createOrReplaceStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editJobStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editJobStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editJobStyleError(),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch editJobStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editJobStyle(mockStyle) });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.editJobStyle$).toBeObservable(hot('a', { a: StylesActions.editJobStyleError() }));
    });
  });

  describe('deleteCompanyStyle$', () => {
    it('should call deleteStyle() and dispatch the action deleteCompanyStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const stylesServiceSpy = spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(true));

      actions$ = hot('a', { a: StylesActions.deleteCompanyStyle() });

      const subject: StylesEffects = TestBed.inject(StylesEffects);
      subject.deleteCompanyStyle$.subscribe();
      getTestScheduler().flush();

      expect(stylesServiceSpy).toHaveBeenCalled();
    });

    it('should fire a deleteCompanyStyleError action when deleteStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteCompanyStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteCompanyStyle$).toBeObservable(hot('a', { a: StylesActions.deleteCompanyStyleError() }));
    });

    it('should fire a deleteCompanyStyleError action when deleteStyle throws an error', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteCompanyStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteCompanyStyle$).toBeObservable(hot('a', { a: StylesActions.deleteCompanyStyleError() }));
    });
  });

  describe('deleteJobStyle$', () => {
    it('should call deleteStyle() and dispatch the action deleteJobStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const stylesServiceSpy = spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(true));

      actions$ = hot('a', { a: StylesActions.deleteJobStyle() });

      const subject: StylesEffects = TestBed.inject(StylesEffects);
      subject.deleteJobStyle$.subscribe();
      getTestScheduler().flush();

      expect(stylesServiceSpy).toHaveBeenCalled();
    });

    it('should fire a deleteJobStyleError action when deleteStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteJobStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteJobStyle$).toBeObservable(hot('a', { a: StylesActions.deleteJobStyleError() }));
    });

    it('should fire a deleteJobStyleError action when deleteStyle throws an error', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteJobStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteJobStyle$).toBeObservable(hot('a', { a: StylesActions.deleteJobStyleError() }));
    });
  });

  describe('createCompanyStyleForNewLayer$', () => {
    it('should call createOrReplaceStyle() and dispatch the action createCompanyStyleForNewLayerSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      const mockCreatedStyle = <any>{ name: 'test' };
      actions$ = hot('a', {
        a: StylesActions.createCompanyStyleForNewLayer({
          style: mockStyle,
          layerId: 'layer-id',
          layerName: 'layer-name',
        }),
      });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>of(mockCreatedStyle));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createCompanyStyleForNewLayer$).toBeObservable(
        hot('a', {
          a: StylesActions.createCompanyStyleForNewLayerSuccess({
            style: mockCreatedStyle,
            layerId: 'layer-id',
            layerName: 'layer-name',
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createCompanyStyleForNewLayerError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', {
        a: StylesActions.createCompanyStyleForNewLayer({
          style: mockStyle,
          layerId: 'layer-id',
          layerName: 'layer-name',
        }),
      });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createCompanyStyleForNewLayer$).toBeObservable(
        hot('a', { a: StylesActions.createCompanyStyleForNewLayerError() })
      );
    });
  });

  describe('createJobStyleForNewLayer$', () => {
    it('should call createOrReplaceStyle() and dispatch the action createJobStyleForNewLayerSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = { name: 'test', jobId: 'job-id' } as Style;
      actions$ = hot('a', {
        a: StylesActions.createJobStyleForNewLayer({ style: mockStyle, layerId: 'layer-id', layerName: 'layer-name' }),
      });
      const serviceSpy = spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(of(null));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createJobStyleForNewLayer$).toBeObservable(
        hot('a', {
          a: StylesActions.createJobStyleForNewLayerSuccess({
            style: mockStyle,
            layerId: 'layer-id',
            layerName: 'layer-name',
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createJobStyleForNewLayerError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test', jobId: 'job-id' };
      actions$ = hot('a', {
        a: StylesActions.createJobStyleForNewLayer({ style: mockStyle, layerId: 'layer-id', layerName: 'layer-name' }),
      });

      spyOn(stylesService, 'createOrReplaceStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createJobStyleForNewLayer$).toBeObservable(
        hot('a', { a: StylesActions.createJobStyleForNewLayerError() })
      );
    });
  });

  describe('addCompanyStylesToJob$', () => {
    it('should call addCompanyStylesToJob and dispatch the action addCompanyStylesToJobSuccess()', () => {
      const stylesService = TestBed.inject(StylesService);
      const addCompanyStylesToJobSpy = spyOn(stylesService, 'copyStylesToJob').and.returnValues(
        of({ stylesMap: {}, styles: STYLES_MOCK })
      );
      const JOB_ID = 'job-id';
      const STYLE_IDS = ['style-id'];

      actions$ = hot('a', {
        a: StylesActions.addCompanyStylesToJob({ styleIds: STYLE_IDS, jobId: JOB_ID }),
      });

      effects = TestBed.inject(StylesEffects);
      expect(effects.addCompanyStylesToJob$).toBeObservable(
        hot('a', {
          a: StylesActions.addCompanyStylesToJobSuccess({
            styles: STYLES_MOCK,
          }),
        })
      );
      expect(addCompanyStylesToJobSpy).toHaveBeenCalled();
    });

    it('should dispatch addCompanyStylesToJobError action when service return result invalid', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const JOB_ID = 'job-id';
      const STYLE_IDS = ['style-id'];
      const error = new Error('Failed to add styles to job');
      const stylesService = TestBed.inject(StylesService);
      spyOn(stylesService, 'copyStylesToJob').and.callFake(() => {
        return throwError(error);
      });

      const styleEffects = TestBed.inject(StylesEffects);
      let emittedAction;
      styleEffects.addCompanyStylesToJob$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(StylesActions.addCompanyStylesToJob({ styleIds: STYLE_IDS, jobId: JOB_ID }));
      tick(2000);

      expect(emittedAction).toEqual(StylesActions.addCompanyStylesToJobError());
    }));
  });
});
