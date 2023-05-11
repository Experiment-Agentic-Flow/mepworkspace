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


describe('SupplyEffects', () => {
  let actions$: Observable<Action>;
  let effects: SupplyEffects;
  let supplyService: jasmine.SpyObj<SupplyService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [SupplyEffects, 
                 provideMockActions(() => actions$), 
                 provideMockStore(), 
                 SupplyDataAccessConfig,        
                 { provide: SupplyService, useValue: {getSupplyOptions : jasmine.createSpy()}}
      ],
    });

    effects = TestBed.inject(SupplyEffects);
    supplyService = TestBed.inject(SupplyService) as jasmine.SpyObj<SupplyService>;
  })

  describe('getSupplyOptions$', () => {
    it('should work', () => {

      //Arrange
      const action = SupplyActions.initializeSupply({projectId:'projId', supplyId: 'supplyId'});
      const supply: SupplyEntity = {};
      const outcome = SupplyActions.initializeSupplySuccess({supply});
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
