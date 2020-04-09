import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffContentComponent } from './takeoff-lists-content.component';
import { By } from '@angular/platform-browser';
import { TakeoffListsContentComponent } from '../takeoff-lists/takeoff-lists.component';
import { MockComponent } from 'ng-mocks';
import { ItemManagerFacade } from '../../../+state/item-manager/item-manager.facade';
import { of, BehaviorSubject } from 'rxjs';

describe('TakeoffContentComponent', () => {
  let component: TakeoffContentComponent;
  let fixture: ComponentFixture<TakeoffContentComponent>;

  beforeEach(async(() => {
    const itemManagerFacade = { 
      takeoffLists$: new BehaviorSubject(null),
      loadTakeoffLists() {}
    };
    TestBed.configureTestingModule({
      providers: [{ provide: ItemManagerFacade, useValue: itemManagerFacade}],
      declarations: [ TakeoffContentComponent, MockComponent(TakeoffListsContentComponent) ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffContentComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a heading for the take off lists', () => {
    const fixture = TestBed.createComponent(TakeoffContentComponent);
    fixture.detectChanges();
    const displayedHeading = fixture.debugElement.query(By.css('.heading')).nativeElement.textContent;
    expect(displayedHeading).toEqual('Takeoff Lists');
  });

  it('should provide the name as the property to be displayed', () => {
    const fixture = TestBed.createComponent(TakeoffContentComponent);
    fixture.detectChanges();
    const listComponent = fixture.debugElement.query(By.directive(TakeoffListsContentComponent)).injector.get(TakeoffListsContentComponent);
    expect(listComponent.displayProperty).toEqual('name');
  });

  it('should provide a list of takeoff lists', () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$.next([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffContentComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(TakeoffListsContentComponent)).injector.get(TakeoffListsContentComponent);

    expect(listComponent.items).toEqual([{ id: '1', name: 'list a'}]);
  });

  it('should request to load takeoff lists', () => {
    const facadeStub :ItemManagerFacade = TestBed.get(ItemManagerFacade);
    facadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');

    const fixture = TestBed.createComponent(TakeoffContentComponent);
    fixture.detectChanges();

    expect(facadeStub.loadTakeoffLists).toHaveBeenCalled();
  });
});
