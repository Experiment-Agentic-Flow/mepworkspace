import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { StylesEffects } from './styles.effects';
import * as StylesActions from './styles.actions';
import { StylesService } from '../services/styles.service';
import { StylesFacade } from './styles.facade';

describe('StylesEffects', () => {
  let actions$: Observable<any>;
  let effects: StylesEffects;

  const stylesService: StylesService = <any>{
    getStyles() {},
    createStyle(style) {},
    updateStyle() {},
    deleteStyle() {},
  };

  const stylesFacade: StylesFacade = <any>{
    selectedStyleId$: of('1234'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        StylesEffects,
        { provide: StylesService, useFactory: () => stylesService },
        { provide: StylesFacade, useFactory: () => stylesFacade },
        provideMockActions(() => actions$),
      ],
    });
    effects = TestBed.inject(StylesEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(StylesEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadStyles$', () => {
    it('should call getStyless dispatch the action loadStylesSuccess()', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyles = {
        data: <any>[
          {
            id: 132556,
            name: 'CUSTOM RANK',
            pointStyle: '',
            strokeWidth: 25,
            highlighterWidth: 8,
            linePattern: 'Solid',
            pointSize: 15,
            lineColor: '',
            highlighterColor: '',
          },
        ],
      };
      const getStylesSpy = spyOn(stylesService, 'getStyles').and.returnValues(<any>of(mockStyles.data));

      actions$ = hot('a', { a: StylesActions.loadStyles() });

      effects = TestBed.inject(StylesEffects);
      expect(effects.loadStyles$).toBeObservable(
        hot('a', {
          a: StylesActions.loadStylesSuccess({
            payload: mockStyles.data,
          }),
        })
      );
      expect(getStylesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadStylesError action when service return result invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      actions$ = hot('a', { a: StylesActions.loadStyles() });
      const serviceSpy = spyOn(stylesService, 'getStyles').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.loadStyles$).toBeObservable(hot('a', { a: StylesActions.loadStylesError() }));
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

  describe('createStyleForNewLayer$', () => {
    it('should call createStyle() and dispatch the action createStyleForNewLayerSuccess', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      const mockCreatedStyle = <any>{ name: 'test' };
      actions$ = hot('a', {
        a: StylesActions.createStyleForNewLayer({ style: mockStyle, layerId: 'layer-id', layerName: 'layer-name' }),
      });
      const serviceSpy = spyOn(stylesService, 'createStyle').and.returnValue(<any>of(mockCreatedStyle));
      effects = TestBed.inject(StylesEffects);

      expect(effects.createStyleForNewLayer$).toBeObservable(
        hot('a', {
          a: StylesActions.createStyleForNewLayerSuccess({
            style: mockCreatedStyle,
            layerId: 'layer-id',
            layerName: 'layer-name',
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createStyleError when service returns a failure or invalid', () => {
      const stylesService = TestBed.inject(StylesService);
      const mockStyle = <any>{ name: 'test' };
      actions$ = hot('a', {
        a: StylesActions.createStyleForNewLayer({ style: mockStyle, layerId: 'layer-id', layerName: 'layer-name' }),
      });

      spyOn(stylesService, 'createStyle').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(StylesEffects);
      expect(effects.createStyleForNewLayer$).toBeObservable(
        hot('a', { a: StylesActions.createStyleForNewLayerError() })
      );
    });
  });
});
