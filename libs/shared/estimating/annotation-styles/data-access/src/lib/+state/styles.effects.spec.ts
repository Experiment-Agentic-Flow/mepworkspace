import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { StylesEffects } from './styles.effects';
import * as StylesActions from './styles.actions';
import { StylesService } from '../services/styles.service';
import { StylesFacade } from './styles.facade';
import { MockService } from 'ng-mocks';

describe('StylesEffects', () => {
  let actions$: Observable<any>;
  let effects: StylesEffects;

  const STYLES_MOCK = <any>[
    {
      id: 132556,
      jobId: 'JOB_ID_MOCK',
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ];

  const stylesServiceStub = MockService(StylesService, {
    getCompanyStyles: () => EMPTY,
    getJobStyles: (jobId) => EMPTY,
    createStyle: (style) => EMPTY,
    updateStyle: (style) => EMPTY,
    deleteStyle: (styleId) => EMPTY,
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

      actions$ = hot('a', { a: StylesActions.loadJobStyles({ jobId: JOB_ID }) });

      effects = TestBed.inject(StylesEffects);
      expect(effects.loadJobStyles$).toBeObservable(
        hot('a', {
          a: StylesActions.loadJobStylesSuccess({
            payload: STYLES_MOCK,
          }),
        })
      );
      expect(getJobsStylesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadJobStylesError action when service return result invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      spyOn(stylesService, 'getJobStyles').and.returnValue(<any>throwError(''));
      const JOB_ID = 'job-id';

      actions$ = hot('a', { a: StylesActions.loadJobStyles({ jobId: JOB_ID }) });

      expect(effects.loadJobStyles$).toBeObservable(hot('a', { a: StylesActions.loadJobStylesError() }));
    });
  });

  describe('createStyle$', () => {
    it('should call createStyle() and dispatch the action createStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      const mockCreatedStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.createStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'createStyle').and.returnValue(<any>of(mockCreatedStyle));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.createStyleSuccess({
            style: mockCreatedStyle,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.createStyle(mockStyle) });

      spyOn(stylesService, 'createStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createStyle$).toBeObservable(hot('a', { a: StylesActions.createStyleError() }));
    });
  });

  describe('editStyle$', () => {
    it('should call editStyle() and dispatch the action editStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ style: { name: 'test' } };
      actions$ = hot('a', { a: StylesActions.editStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'updateStyle').and.returnValue(<any>of(true));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editStyleSuccess({
            style: mockStyle.style,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call editStyle() and dispatch the action editStyleError when updateStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editStyle(mockStyle) });
      const serviceSpy = spyOn(stylesService, 'updateStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);

      expect(effects.editStyle$).toBeObservable(
        hot('a', {
          a: StylesActions.editStyleError(),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch editStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', { a: StylesActions.editStyle(mockStyle) });

      spyOn(stylesService, 'updateStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.editStyle$).toBeObservable(hot('a', { a: StylesActions.editStyleError() }));
    });
  });

  describe('deleteStyle$', () => {
    it('should call deleteStyle() and dispatch the action deleteStyleSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const stylesServiceSpy = spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(true));

      actions$ = hot('a', { a: StylesActions.deleteStyle() });

      const subject: StylesEffects = TestBed.inject(StylesEffects);
      subject.deleteStyle$.subscribe();
      getTestScheduler().flush();

      expect(stylesServiceSpy).toHaveBeenCalled();
    });

    it('should fire a deleteStyleError action with deleteStyle returns false', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>of(false));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteStyle$).toBeObservable(hot('a', { a: StylesActions.deleteStyleError() }));
    });

    it('should fire a deleteStyleError action with deleteStyle error', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.deleteStyle() });

      spyOn(stylesService, 'deleteStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.deleteStyle$).toBeObservable(hot('a', { a: StylesActions.deleteStyleError() }));
    });
  });

  describe('createCompanyStyleForNewLayer$', () => {
    it('should call createStyle() and dispatch the action createCompanyStyleForNewLayerSuccess', () => {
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
      const serviceSpy = spyOn(stylesService, 'createStyle').and.returnValue(<any>of(mockCreatedStyle));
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

      spyOn(stylesService, 'createStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createCompanyStyleForNewLayer$).toBeObservable(
        hot('a', { a: StylesActions.createCompanyStyleForNewLayerError() })
      );
    });
  });

  describe('createJobStyleForNewLayer$', () => {
    it('should call createStyle() and dispatch the action createJobStyleForNewLayerSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test', jobId: 'job-id' };
      const mockCreatedStyle = <any>{ name: 'test' };
      actions$ = hot('a', {
        a: StylesActions.createJobStyleForNewLayer({ style: mockStyle, layerId: 'layer-id', layerName: 'layer-name' }),
      });
      const serviceSpy = spyOn(stylesService, 'createStyle').and.returnValue(<any>of(mockCreatedStyle));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createJobStyleForNewLayer$).toBeObservable(
        hot('a', {
          a: StylesActions.createJobStyleForNewLayerSuccess({
            style: mockCreatedStyle,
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

      spyOn(stylesService, 'createStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createJobStyleForNewLayer$).toBeObservable(
        hot('a', { a: StylesActions.createJobStyleForNewLayerError() })
      );
    });
  });
});
