import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ScheduleItemsEffects } from './schedule-items.effects';
import { ReplaySubject, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { DataPersistence } from '@nrwl/nx';
 
describe('Schedule Item Effects', () => {
  let actions$: ReplaySubject<any>;
  
  const initialState = { schduleitems: {
    scheduleItems: [],
    scheduleItemTypes: []
    } 
  };
  const scheduleItemsService = {};
 
  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        ScheduleItemsEffects,
        DataPersistence,
        { provide: ScheduleItemsService, useValue: scheduleItemsService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    })
  });

  describe('loadScheduleItems$', () => {
    it('should emit a load success with a payload of the items fetched from the server', () => {
      const subject = <ScheduleItemsEffects>TestBed.get(ScheduleItemsEffects);
      
      const emits = [];
      subject.loadScheduleItems$.subscribe((action)=> {
        emits.push(action);
      });

      //Act
      actions$.next(ScheduleItemActions.loadScheduleItems());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemsLoadSuccess([]));
    });
  });

  describe('loadScheduleItemTypes$', () => {
    it('should emit a load success with a payload of the items fetched from the server', () => {
      const subject = <ScheduleItemsEffects>TestBed.get(ScheduleItemsEffects);
      
      const emits = [];
      subject.loadScheduleItemTypes$.subscribe((action)=> {
        emits.push(action);
      });

      //Act
      actions$.next(ScheduleItemActions.loadScheduleItemTypes());

      // Assert
      expect(emits[0]).toEqual(ScheduleItemActions.scheduleItemTypesLoadSuccess([]));
    });
  });

  describe('saveScheduleitem$', () => {
    it('should call saveScheduleItem with schedule item', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleItemsEffects = TestBed.get(ScheduleItemsEffects);
      scheduleItemsService.saveScheduleItem = jasmine.createSpy('saveScheduleItem').and.returnValue(of('1'));

      actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));
      subject.saveScheduleitem$.subscribe();

      expect(scheduleItemsService.saveScheduleItem).toHaveBeenCalledWith({ id: 'scheduleitem-id' });
    });

    it('should return a schedule item save success action', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleItemsEffects = TestBed.get(ScheduleItemsEffects);

      scheduleItemsService.saveScheduleItem = () => of(undefined);
      actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));

      const emits = [];
      subject.saveScheduleitem$.subscribe((action)=> {
        emits.push(action);
      });

      expect(emits[0]).toEqual(ScheduleItemActions.saveScheduleItemSuccess(<any>{ id: 'scheduleitem-id' }));
    });

    it('should handle errors by returning a schedule item save error action and notifying the user', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleItemsEffects = TestBed.get(ScheduleItemsEffects);
      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() =>{});

      scheduleItemsService.saveScheduleItem = () => throwError('error saving schedule item');
      actions$.next(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));
     
      const emits = [];
      subject.saveScheduleitem$.subscribe((action)=> {
        emits.push(action);
      });

      expect(emits[0]).toEqual(ScheduleItemActions.saveScheduleItemError('error saving schedule item'));
      expect(toastSpy).toHaveBeenCalled();
    });
  });

});