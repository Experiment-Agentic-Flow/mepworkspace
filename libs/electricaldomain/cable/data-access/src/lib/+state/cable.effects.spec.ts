import { TestBed } from '@angular/core/testing';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';

import { CableEffects } from './cable.effects';
import { CableFacade } from './cable.facade';
import { CableService } from '../services/cable.services';
import * as CableActions from './cable.actions';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';
import { TranslocoTestingModule } from '@jsverse/transloco'
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { CableEntity } from './cable.models';
//import { jest } from '@jest/globals';

describe('CableEffects', () => {
  let actions: Observable<Action> = of();
  let effects: CableEffects;
  let cableService: jest.Mocked<CableService>;
  let applyService: ApplyStateService;

  beforeEach(() => {
    cableService = { getCableOptionsWithCurrentState: jest.fn()} as any;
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
      providers: [CableFacade, CableEffects, provideMockActions(() => actions), provideMockStore(), CableDataAccessConfig],
    });

    effects = TestBed.inject(CableEffects);
    applyService = TestBed.inject(ApplyStateService);
  });

  // TODO add tests.
  // it('should create', () => {
  //   expect(effects).toBeDefined();
  // });

  it('should dispatch updateCableOptionsSuccess on success', (done) => {
    const cableEntity = {} as CableEntity;
    cableService.getCableOptionsWithCurrentState.mockReturnValue(of(cableEntity));
    actions = of(CableActions.updateCableOptions({ projectId: 'p1', cableId: 'c1', cable: {} as any }));
    
    effects.getCableOptionsWithCurrentState$.subscribe(action => {
      expect(action).toEqual(CableActions.updateCableOptionsSuccess({ cable: cableEntity }));
      done();
    });
  });
});
