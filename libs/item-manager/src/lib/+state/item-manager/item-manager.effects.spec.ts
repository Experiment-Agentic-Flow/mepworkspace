import { TestBed, async } from '@angular/core/testing';

import { Observable, ReplaySubject } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { ItemManagerEffects } from './item-manager.effects';
import * as ItemManagerActions from './item-manager.actions';
import { provideMockStore } from '@ngrx/store/testing';
import { ItemManagerFacade } from './item-manager.facade';

describe('Item Manager Effects', () => {
  // let actions$: ReplaySubject<any>;
  // beforeEach(() => {
  //   actions$ = new ReplaySubject(1);

  //   const initialState = {
  //       managedItems: []
  //   };
  //   const itemManagerService = {}
  //   const itemManagerFacade = {}
  //   const stateService = {};

  //   TestBed.configureTestingModule({
  //     imports: [],
  //     providers: [
  //       ItemManagerEffects,
  //       DataPersistence,
  //       { provide: ItemManagerService, useFactory: () => itemManagerService },
  //       { provide: StateService, useFactory: () => stateService },
  //       { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
  //       provideMockActions(() => actions$),
  //       provideMockStore({ initialState })
  //     ],
  //   })
  // });
  
  // describe('loadManagedItems$', () => {
  //   it('should disptach an action to load the items fetched from the API', () => {
  //     const itemManagerService: ItemManagerService = TestBed.get(ItemManagerService);
  //     const stateService: StateService = TestBed.get(StateService);
  //     stateService.selectedEstimateId$ = of('selected-estimate-id');
  //     itemManagerService.loadManagedItems = jasmine.createSpy('loadManagedItems').and.returnValue(of([]));
  //     const subject = <ItemManagerEffects>TestBed.get(ItemManagerEffects);
  //     const emits = [];
  //     subject.loadManagedItems$.subscribe(action => emits.push(action))

  //     // Act
  //     actions$.next(ItemManagerActions.loadManagedItems());

  //     // Assert
  //     expect(itemManagerService.loadManagedItems).toHaveBeenCalledWith('selected-estimate-id');
      // expect(emits[0]).toEqual(ItemManagerActions.managedItemsLoadSuccess([]));
  //   });
  // });

    // let actions: Observable<any>;
  // let effects: ItemManagerEffects;

  // beforeEach(() => {
  //   TestBed.configureTestingModule({
  //     imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
  //     providers: [ItemManagerEffects, DataPersistence, provideMockActions(() => actions)]
  //   });

  //   effects = TestBed.get(ItemManagerEffects);
  // });


});
