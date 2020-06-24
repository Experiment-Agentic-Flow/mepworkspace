import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, Observable, of } from 'rxjs';
import { ItemManagerFacade } from '../+state/item-manager/item-manager.facade';
import { TakeoffListsResolverService } from './takeofflist-resolver.service';
import { loadTakeoffListsSuccess, loadTakeoffListsFailed } from '../+state/item-manager/item-manager.actions';
import { hot } from 'jasmine-marbles';

describe('Takeoff List Resolver Service', () => {
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const itemManagerFacade: ItemManagerFacade = <any>{
      loadTakeoffLists() { } ,
      get takeoffListsLoaded$() { return; }
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffListsResolverService,
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(TakeoffListsResolverService);

    expect(subject).toBeTruthy();
  });

  it('should load the Takeoff List', () => {
    const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
    itemManagerFacadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');
    const subject = TestBed.get(TakeoffListsResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(itemManagerFacadeStub.loadTakeoffLists).toHaveBeenCalledWith();
  });

   it('should have emitted ONLY when the Takeoff Lists are loaded successfully',()=>{

    const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
    const subject = TestBed.get(TakeoffListsResolverService);
    itemManagerFacadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');   
    actions$ = hot('a', { a: loadTakeoffListsSuccess(<any>[]) });

    spyOnProperty(itemManagerFacadeStub, 'takeoffListsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
   
  
  });

  it('should emit an error if there is an error loading the Takeoff lists', () => {

    const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
    itemManagerFacadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');
    const subject = TestBed.get(TakeoffListsResolverService);
    actions$ = hot('a', { a: loadTakeoffListsFailed(Error('error')) });

    spyOnProperty(itemManagerFacadeStub, 'takeoffListsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('#', null, loadTakeoffListsFailed(Error('error')));

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);

  });

 
});