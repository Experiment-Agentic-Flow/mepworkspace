import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { hot } from '@nrwl/angular/testing';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { StylesEffects } from './styles.effects';
import * as StylesActions from './styles.actions';
import { StylesService } from '../services/styles.service';

describe('StylesEffects', () => {
  let actions$: Observable<any>;
  let effects: StylesEffects;

  const stylesService: StylesService = <any>{
    getStyles() { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        StylesEffects,
        { provide: StylesService, useFactory: () => stylesService },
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
      const mockStyles = { data: <any>[{ "id": 132556, "name": "CUSTOM RANK", "pointStyle": "", "strokeWidth": 25, "highlighterWidth": 8, "linePattern": "Solid", "pointSize": 15, "lineColor": "", "highlighterColor": "" }] };
      const getStylesSpy = spyOn(stylesService, 'getStyles').and
        .returnValues(<any>of(mockStyles.data));

      actions$ = hot('a', { a: StylesActions.loadStyles() });

      effects = TestBed.inject(StylesEffects);
      const defaultstyle = { id: "default", name: "Default", pointStyle: null, linePattern: "Solid", pointSize: 10, strokeWidth: 7, highlighterWidth: 20, pointColor: "#00437b", fillColor: "#009ad9", lineColor: "#00437b", highlighterColor: "#ffff00", transparency: "0%" };
      expect(effects.loadStyles$).toBeObservable(hot('a', {
        a: StylesActions.loadStylesSuccess({
          payload: [defaultstyle, ...mockStyles.data]
        })
      }));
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

});