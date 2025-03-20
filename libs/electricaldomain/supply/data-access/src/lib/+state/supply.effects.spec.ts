import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, throwError } from 'rxjs';
import { SupplyDataAccessConfig } from '../config/supply.config';
import * as SupplyActions from './supply.actions';
import { SupplyEffects } from './supply.effects';
import { SupplyService } from './supply.services';
import { SupplyEntity } from './supply.models';
import { SupplyFacade } from './supply.facade';
import { TranslocoTestingModule } from '@ngneat/transloco';


describe('SupplyEffects', () => {
  let actions$: Observable<Action>;
  let effects: SupplyEffects;
  let supplyService: jasmine.SpyObj<SupplyService>;
  let supplyFacade: SupplyFacade;

  const supplyFacadeStub: SupplyFacade = <any>{  
    projectId$: "",
    supplyId$: "",
    supply$: {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [provideMockActions(() => actions$), 
                 provideMockStore(), 
                 SupplyDataAccessConfig,        
                 {
                  provide: SupplyFacade,
                  useFactory: () => supplyFacadeStub
                 },
                 { provide: SupplyService, useValue: {getSupplyOptions : jasmine.createSpy()}},
                 SupplyEffects
      ],
    });

    supplyService = TestBed.inject(SupplyService) as jasmine.SpyObj<SupplyService>;
    supplyFacade = TestBed.inject(SupplyFacade) as SupplyFacade;
    effects = TestBed.inject(SupplyEffects);
  })

  describe('getSupplyOptions$', () => {
    it('should work', () => {

      //Arrange
      const action = SupplyActions.initializeSupply({projectId:'projId', supplyId: 'supplyId'});
      const supply: SupplyEntity = {};
      const outcome = SupplyActions.initializeSupplySuccess({projectId: 'projId', supplyId: 'supplyId', supply});
      const response = cold('-a|', {a:supply});
      const expected = cold('--b', {b: outcome})

      //Act
      actions$ = hot('-a', {a: action});
      supplyService.getSupplyOptions.and.returnValue(response);
      
      //Assert
      expect(effects.getSupplyOptions$).toBeObservable(expected);

    });
  });

  it('should fail and return an action with the error', () => {
    const action = SupplyActions.initializeSupply({projectId: '', supplyId: '' });
    const error = new Error('some error') as any;
    const errorText = 'SomeError' as any;
    const outcome = SupplyActions.initializeSupplyFailure({error});

    actions$ = hot('-a|', { a: action });
    const response = cold('-#|', {}, error);
    supplyService.getSupplyOptions.and.returnValue(response);

    const expected = cold('--(b|)', { b: outcome });
    expect(effects.getSupplyOptions$).toBeObservable(expected);
  });


});
