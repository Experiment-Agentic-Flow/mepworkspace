import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TakeoffManagerOverviewComponent } from './takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/takeoff-item-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import { QuantityTakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { of } from 'rxjs';

describe('TakeoffManagerOverviewComponent', () => {
  let component : TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;

  beforeEach(waitForAsync(() => {
    const newItem = {
      id: '1' ,
      itemDescription: 'desc',
      itemType: 'cable'
    }
    const takeoffFacade = MockService(QuantityTakeoffFacade, {
      quantityTakeoffFinished$: of(null),
      quantityTakeoffItem$: of(newItem),
    });
  
    TestBed.configureTestingModule({
      declarations: [TakeoffManagerOverviewComponent, MockComponent(TakeoffItemGridComponent)],
      providers:[
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should initialize the mock data on init", () => {
    component.ngOnInit();
    expect(component.takeoffItems.length).toBeGreaterThan(0);
  });

  it("should open slider panel on AddTakeoff Button Click",()=>{
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let facadeSpy = spyOn(facade, "onAddQuantityTakeoffButtonClick");

    component.onAddTakeoffButtonClick();
    expect(component.isAddTakeoffItemSliderOpened).toBeTruthy();
    expect(facadeSpy).toHaveBeenCalled();    
  });

  it("should add the new Item on TakeoffPanel Add Takeoff",()=>{
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let commitSpy = spyOn(facade, "commitQuantityTakeoff");
    let commitSuccessSpy = spyOn(facade, "commitSuccess");
    component.newlyAddedTakeoffItem = undefined;
  
    component.onTakeoffPanelAddTakeoff();
    expect(component.newlyAddedTakeoffItem).toBeDefined;
    expect(commitSpy).toHaveBeenCalled();    
    expect(commitSuccessSpy).toHaveBeenCalled();    

  });

  it("should set close panel variable on Takeoff Panel Close", ()=>{
    component.isAddTakeoffItemSliderOpened = true;

    component.onTakeoffPanelClose();
    expect(component.isAddTakeoffItemSliderOpened).toBeFalsy();
  });
 

});
