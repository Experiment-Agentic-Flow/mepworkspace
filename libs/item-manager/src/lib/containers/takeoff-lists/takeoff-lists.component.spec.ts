import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import { By } from '@angular/platform-browser';
import { GridViewComponent } from '@hcworkspace/share';
import { MockComponent } from 'ng-mocks';
import { ActiveArea } from '../../models/active-area';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('TakeoffListsComponent', () => {
  let component: TakeoffListsComponent;
  let fixture: ComponentFixture<TakeoffListsComponent>;

  beforeEach(async(() => {
    const itemManagerFacade = {
      loadTakeoffLists: jasmine.createSpy('loadTakeoffLists'),
      setSelectedArea: jasmine.createSpy(),
      takeoffLists$: of()
    }
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ TakeoffListsComponent, MockComponent(GridViewComponent) ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: ItemManagerFacade, useValue: itemManagerFacade }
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

  it('should display a title for the take off lists', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);
    expect(listComponent.title).toBeDefined();
  });

  it('should display the take off lists as a card view', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);
    expect(listComponent.gridStyle).toEqual('card');
  });

  it('should provide a list of takeoff lists', () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$ = of([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);

    expect(listComponent.items).toEqual([{ id: '1', name: 'list a'}]);
  });

  it('should display the name of takeoff list items', () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$ = of([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);

    expect(listComponent.displayName).toEqual('name');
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
    expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith({id:'', isItemList: false, type: AreaType.TakeoffLists});
  });
});
