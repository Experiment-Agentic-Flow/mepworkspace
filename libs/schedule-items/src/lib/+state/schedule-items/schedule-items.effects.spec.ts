import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { ScheduleItemsEffects } from './schedule-items.effects';
import { ReplaySubject, of, throwError, BehaviorSubject, pipe } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { DataPersistence } from '@nrwl/angular';
import { StateService } from '../../application-services/state.service';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { TranslocoService } from '@ngneat/transloco';
import { OptimisticUpdateStatus } from './schedule-items.reducer';

describe('Schedule Item Effects', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const initialState = {
      schduleitems: {
        scheduleItems: [],
        scheduleItemTypes: []
      }
    };
    const scheduleItemsService = {}
    const scheduleItemsFacade = {}
    const stateService = {};
    const translocoService = {
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
      },
      translateObject() { }
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ScheduleItemsEffects,
        DataPersistence,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: ScheduleItemsService, useFactory: () => scheduleItemsService },
        { provide: StateService, useFactory: () => stateService },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ],
    })
  });

  describe('loadUnassignedScheduleItems$', () => {
    it('should disptach an action to load unassigned schedule items from the server for the selected estimate', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadUnassignedScheduleItems = jasmine.createSpy('loadUnassignedScheduleItems').and.returnValue(of([]));
      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadUnassignedScheduleItems$.subscribe(action => emits.push(action))

      // Act
      actions$.next(ScheduleItemActions.loadUnassignedScheduleItems());

      // Assert
      expect(scheduleItemsService.loadUnassignedScheduleItems).toHaveBeenCalledWith('selected-estimate-id');
      expect(emits[0]).toEqual(ScheduleItemActions.unassignedScheduleItemsLoadSuccess([]));
    });

    it('should disptach an error action when an error is encountered', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadUnassignedScheduleItems = jasmine.createSpy('loadUnassignedScheduleItems').and.throwError(<any>{});
      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadUnassignedScheduleItems$.subscribe(action => emits.push(action))

      // Act
      actions$.next(ScheduleItemActions.loadUnassignedScheduleItems());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.unassignedScheduleItemsLoadError(undefined));
    });
  });

  describe('loadScheduleItems$', () => {
    it('should disptach an action to save the the items fetched from the API for the selected estimate', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadScheduleItems = jasmine.createSpy('loadScheduleItems').and.returnValue(of([]));
      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadScheduleItems$.subscribe(action => emits.push(action))

      // Act
      actions$.next(ScheduleItemActions.loadScheduleItems());

      // Assert
      expect(scheduleItemsService.loadScheduleItems).toHaveBeenCalledWith('selected-estimate-id');
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemsLoadSuccess([]));
    });

    it('should disptach an error action when an error is encountered', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadScheduleItems = jasmine.createSpy('loadScheduleItems').and.throwError(<any>{});
      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadScheduleItems$.subscribe(action => emits.push(action))

      // Act
      actions$.next(ScheduleItemActions.loadScheduleItems());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemsLoadError(undefined));
    });
  });

  describe('loadScheduleItemTypes$', () => {
    it('should dispatch an action to save the item types fetched from the server for the selected estimate', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadScheduleItemTypes = jasmine.createSpy('loadScheduleItemTypes').and.returnValue(of([]));

      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadScheduleItemTypes$.subscribe(action => emits.push(action));

      // Act
      actions$.next(ScheduleItemActions.loadScheduleItemTypes());

      // Assert
      expect(scheduleItemsService.loadScheduleItemTypes).toHaveBeenCalledWith('selected-estimate-id');
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemTypesLoadSuccess([]));
    });

    it('should disptach an error action when an error is encountered', () => {
      const scheduleItemsService = TestBed.inject(ScheduleItemsService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      scheduleItemsService.loadScheduleItemTypes = jasmine.createSpy('loadScheduleItemTypes').and.throwError(<any>{});

      const subject = TestBed.inject(ScheduleItemsEffects);
      const emits = [];
      subject.loadScheduleItemTypes$.subscribe(action => emits.push(action));

      // Act
      actions$.next(ScheduleItemActions.loadScheduleItemTypes());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemTypesLoadError(undefined));
    });
  });

  describe('Add Schedule Item', () => {
    describe('addScheduleItemOptimistic$', () => {
      it('should dispatch an action to create the optimistically added schedule item when the assigned item type is pre-existing', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id', itemTypeId: 'item-type-id', optimisticStatus: OptimisticUpdateStatus.PendingCreate }]);
        scheduleItemsFacade.optimisticUpdates$ = of({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));

        // Assert
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
      });

      it('should ONLY dispatch an action to create the optimistically added schedule item once the assigned item type has been created', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);

        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate] });

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act / Assert (assigned item type has pending operation to be created)
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);

        // Act / Assert (assigned item type no longer has pending operation)
<<<<<<< HEAD

        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
    expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
=======
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
      });

      it('should ONLY dispatch a single action to create the optimistically added schedule item', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);

        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);

        // Multiple emits on the inner observable for item types should not trigger multiple actions to be dispatched.
<<<<<<< HEAD
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
=======
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });

        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
      });

      it('should dispatch an action to report the schedule item could not be created when the assigned item type failed to be created', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);

        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate] });

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
<<<<<<< HEAD
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);

=======
        actions$.next(ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Failed] });
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04

        // Assert
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
      });
    });

    describe('addScheduleItem$', () => {
      it('should make an API request to create the optimistically added schedule item for the current estimate', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        scheduleItemsService.addScheduleItem = jasmine.createSpy('addScheduleItem').and.returnValue(of('1'));

        const subject = TestBed.inject(ScheduleItemsEffects);

        // Act
        actions$.next(ScheduleItemActions.addScheduleItem(<any>{ estimateId: 'estimate-id', id: 'scheduleitem-id' }));
        subject.addScheduleItem$.subscribe();

        // Assert
        expect(scheduleItemsService.addScheduleItem).toHaveBeenCalledWith({ estimateId: 'selected-estimate-id', id: 'scheduleitem-id' });
      });

      it('should dispatch an action to report the item was created succesfully with a payload of the created item', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        scheduleItemsService.addScheduleItem = () => of(<any>{ id: 'scheduleitem-id' });

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Asssert
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItemSuccess(<any>{ id: 'scheduleitem-id' }));
      });

      it('should dispatch an action to report that the optimsitically added schedule item failed to be saved', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = of([]);

        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.addScheduleItem = () => throwError('error saving schedule item');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits.find(x => x.type === ScheduleItemActions.addScheduleItemError.type)).toBeTruthy();
      });

      it('should dispatch an action to rollback the optimistically added schedule item when the schedule item failed to be saved', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.addScheduleItem = () => throwError('error saving schedule item');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits.find(x => x.type === ScheduleItemActions.addScheduleItemUndo.type)).toBeDefined();
      });
    });
  });

  describe('Save Schedule Item', () => {
    describe('saveScheduleItemOptimistic$', () => {
      it('should dispatch an action to store the optimistically saved schedule item when the assigned item type is pre-existing', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id', itemTypeId: 'item-type-id', optimisticStatus: OptimisticUpdateStatus.PendingCreate }]);
        scheduleItemsFacade.optimisticUpdates$ = of({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.saveScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));

        // Assert
        expect(emits[0]).toEqual(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
      });

      it('should ONLY dispatch an action to store the optimistically saved schedule item once the assigned item type has been created', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);

        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate] });

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act / Assert (assigned item type has pending operation to be created)
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);

        // Act / Assert (assigned item type no longer has pending operation)
<<<<<<< HEAD
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
=======
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
      });

      it('should ONLY dispatch a single action to store the optimistically saved schedule item', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);

        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);


        // Multiple emits on the inner observable for item types should not trigger multiple actions to be dispatched.
<<<<<<< HEAD
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
=======
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04

      });

      it('should dispatch an action to report the schedule item could not be saved when the assigned item type failed to be created', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);
        
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate] });

>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
<<<<<<< HEAD
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);
=======
        actions$.next(ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }));
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'item-type-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Failed] });
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04

        
        // Assert
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
      });
    });

    describe('saveScheduleItem$', () => {
      it('should make an API request to store the optimistically saved schedule item for the current estimate', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        scheduleItemsService.saveScheduleItem = jasmine.createSpy('saveScheduleItem').and.returnValue(of('1'));

        const subject = TestBed.inject(ScheduleItemsEffects);

        // Act
        actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ estimateId: 'estimate-id', id: 'scheduleitem-id' }));
        subject.saveScheduleItem$.subscribe();

        // Assert
        expect(scheduleItemsService.saveScheduleItem).toHaveBeenCalledWith({ estimateId: 'selected-estimate-id', id: 'scheduleitem-id' });
      });

      it('should dispatch an action to report the item was saved successfully with a payload of the edited Id', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        scheduleItemsService.saveScheduleItem = () => of(true);

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.saveScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Asssert
        expect(emits[0]).toEqual(ScheduleItemActions.saveScheduleItemSuccess('scheduleitem-id'));
      });

      it('should dispatch an action to report that the optimsitically saved schedule item failed to be saved', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = of([]);

        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.saveScheduleItem = () => throwError('error saving schedule item');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.saveScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits.find(x => x.type === ScheduleItemActions.saveScheduleItemError.type)).toBeTruthy();
      });

      it('should dispatch an action to rollback the optimistically saved schedule item when the schedule item failed to be saved', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.saveScheduleItem = () => throwError('error saving schedule item');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.saveScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits.find(x => x.type === ScheduleItemActions.saveScheduleItemUndo.type)).toBeDefined();
      });
    });
  });

  describe('Add Schedule Item Type', () => {    describe('addScheduleItemTypeOptimistic$', () => {
      it('should dispatch an action to create the optimistically added schedule item type', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItemTypes$ = of([{ id: 'itemtype-id', name: 'item type' }]);

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemTypeOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id', name: 'item type' }));

        // Assert
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItemType(<any>{ id: 'itemtype-id', name: 'item type' }));
      });

      it('should ignore optimistically added schedule item types that are already being created. ', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemTypeOptimistic$.subscribe(action => emits.push(action));

        actions$.next(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id', name: 'item type' }));
        actions$.next(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id', name: 'item type' }));

        expect(emits.length).toEqual(1);
      });

      it('should allow optimistically added schedule item types that are not already being created. ', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemTypeOptimistic$.subscribe(action => emits.push(action));

        actions$.next(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id-1', name: 'item type' }));
        actions$.next(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id-2', name: 'item type' }));

        expect(emits.length).toEqual(2);
      });
    });

    describe('addScheduleItemType$', () => {
      it('should request to create the optimistically added schedule item type for the current estimate and correct discriminator based on UK license', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        stateService.isUkLicense$ = of(true);

        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType').and.returnValue(of({}));
        const subject = TestBed.inject(ScheduleItemsEffects);

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemType(<any>{ id: 'item-type-id', name: 'new-item-type' }));
        subject.addScheduleItemType$.subscribe();

        expect(scheduleItemsService.saveScheduleItemType).toHaveBeenCalledWith(<any>{
          id: 'item-type-id', name: 'new-item-type',
          estimateId: 'selected-estimate-id', discriminator: 'UK'
        });
      })

      it('should request to create the optimistically added schedule item type for the current estimate and correct discriminator based on US license', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        stateService.isUkLicense$ = of(false);

        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType').and.returnValue(of({}));
        const subject = TestBed.inject(ScheduleItemsEffects);

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemType(<any>{ id: 'item-type-id', name: 'new-item-type' }));
        subject.addScheduleItemType$.subscribe();

        expect(scheduleItemsService.saveScheduleItemType).toHaveBeenCalledWith(<any>{
          id: 'item-type-id', name: 'new-item-type',
          estimateId: 'selected-estimate-id', discriminator: 'US'
        });
      })

      it('should dispatch an action to report the schedule item type was created successful with a payload of the the item type', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        stateService.isUkLicense$ = of(true);

        scheduleItemsService.saveScheduleItemType = () => of(<any>{ id: 'item-type-id' });
        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemType$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemType(<any>{ id: 'item-type-id', name: 'new-item-type' }));

        // Asssert
        expect(emits[0]).toEqual(ScheduleItemActions.addScheduleItemTypeSuccess(<any>{ id: 'item-type-id' }));
      });

      it('should dispatch an action to rollback the optimistically added schedule item type when the type failed to create', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');
        stateService.isUkLicense$ = of(true);

        scheduleItemsService.saveScheduleItemType = () => throwError('error saving schedule item type');
        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.addScheduleItemType$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.addScheduleItemType(<any>{ id: 'item-type-id', name: 'new-item-type' }));

        // Asssert
        expect(emits.find(x => x.type === ScheduleItemActions.addScheduleItemTypeUndo.type)).toBeDefined();
      });
    });
  });

  describe('Delete Schedule Item', () => {

    describe('deleteScheduleItemOptimistic$', () => {
      it('should dispatch an action to delete an optimistically deleted schedule item when the item is pre-existing', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = of({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
      });

      it('should ONLY dispatch an action to delete the schedule item once any pending create operations have finished successfully', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
<<<<<<< HEAD
        scheduleItemsFacade.scheduleItems$ =<any> new BehaviorSubject([{ id: 'scheduleitem-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
        const subject:ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
=======
        scheduleItemsFacade.scheduleItems$ = <any>new BehaviorSubject([{ id: 'scheduleitem-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate] });
        const subject: ScheduleItemsEffects = TestBed.inject(ScheduleItemsEffects);
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act / Assert (item is pending to be created)
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(0);

        // Act / Assert (item has been created)
<<<<<<< HEAD
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id':[OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete]});
          
          
=======
        (scheduleItemsFacade.optimisticUpdates$ as BehaviorSubject<any>).next({ 'scheduleitem-id': [OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete] });
>>>>>>> c660a90cd1dd249e2eb24549d26a4347de6abd04
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));
      });

      it('should ignore optimistically deleted schedule items that are already being deleted. ', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id', itemTypeId: 'item-type-id' }]);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
        expect(emits.length).toEqual(1);
      });

      it('should allow optimistically deleted schedule items that are not already being deleted. ', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.optimisticUpdates$ = new BehaviorSubject({});

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItemOptimistic$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id-1' }));
        actions$.next(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id-2' }));

        expect(emits.length).toEqual(2);
      });
    });

    describe('deleteScheduleItem$', () => {
      it('should make an API request to delete the optimistically deleted schedule item', () => {
        const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
        scheduleItemsFacade.scheduleItems$ = new BehaviorSubject(<any>[{ id: 'scheduleitem-id', status: OptimisticUpdateStatus.PendingDelete }]);

        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.deleteScheduleItem = jasmine.createSpy('deleteScheduleItem').and.returnValue(of(true));

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(scheduleItemsService.deleteScheduleItem).toHaveBeenCalledWith('scheduleitem-id');
      })

      it('should dispatch an action to report the schedule item was deleted successfully with a payload of the deleted item', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);

        scheduleItemsService.deleteScheduleItem = jasmine.createSpy('deleteScheduleItem').and.returnValue(of(true));
        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItem$.subscribe(action => emits.push(action))

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'item-id', name: 'new-item' }));

        // Assert
        expect(emits[0]).toEqual(ScheduleItemActions.deleteScheduleItemSuccess(<any>{ id: 'item-id', name: 'new-item' }));
      });

      it('should dispatch an action to rollback the optimistically deleted schedule item when the schedule item failed to delete', () => {
        const scheduleItemsService = TestBed.inject(ScheduleItemsService);
        scheduleItemsService.deleteScheduleItem = () => throwError('error deleting schedule item');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(ScheduleItemsEffects);
        const emits = [];
        subject.deleteScheduleItem$.subscribe(action => emits.push(action));

        // Act
        actions$.next(ScheduleItemActions.deleteScheduleItem(<any>{ id: 'scheduleitem-id' }));

        // Assert
        expect(emits.find(x => x.type === ScheduleItemActions.deleteScheduleItemUndo.type)).toBeDefined();
      });
    });
  });

  describe('scheduleItemsError$', () => {
    it('should notify the user when an error occurs during the creation of a schedule item', () => {
      const toastService = TestBed.inject(ToastService);
      toastService.error = jasmine.createSpy('error');

      const subject = TestBed.inject(ScheduleItemsEffects);
      subject.scheduleItemsError$.subscribe();

      // Act
      actions$.next(ScheduleItemActions.addScheduleItemError('error'));

      // Assert
      expect(toastService.error).toHaveBeenCalledWith('error');
    });
  });
});