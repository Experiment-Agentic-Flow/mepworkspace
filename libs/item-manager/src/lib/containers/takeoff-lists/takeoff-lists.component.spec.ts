import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { By } from '@angular/platform-browser';
import { ItemListComponent } from '@hcworkspace/share';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { ActiveArea } from '../../models/active-area';

describe('TakeoffListsComponent', () => {
  let component: TakeoffListsComponent;
  let fixture: ComponentFixture<TakeoffListsComponent>;

  beforeEach(async(() => {
    const itemManagerFacade = {
      takeoffLists$: new BehaviorSubject(null),
      loadTakeoffLists() {}
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ItemManagerFacade, useValue: itemManagerFacade}
      ],
      declarations: [
        TakeoffListsComponent,
        MockComponent(ItemListComponent)
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display a heading for the take off lists', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    const displayedHeading = fixture.debugElement.query(By.css('.heading')).nativeElement.textContent;
    expect(displayedHeading).toEqual('Takeoff Lists');
  });

  it('should provide the name as the property to be displayed', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);
    expect(listComponent.displayProperty).toEqual('name');
  });

  it('should provide a list of takeoff lists', () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$.next([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);

    expect(listComponent.items).toEqual([{ id: '1', name: 'list a'}]);
  });

  it('should request to load takeoff lists', () => {
    const facadeStub :ItemManagerFacade = TestBed.get(ItemManagerFacade);
    facadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    expect(facadeStub.loadTakeoffLists).toHaveBeenCalled();
  });

  it('should set the currently active area to be Takeoff Lists', () => {
    const itemManagerFacade = TestBed.get(ItemManagerFacade);

    fixture = TestBed.createComponent(TakeoffListsComponent);
    component = fixture.componentInstance;
    expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith(ActiveArea.TakeoffLists);
  });
});
