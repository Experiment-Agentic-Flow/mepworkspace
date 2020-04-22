import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';

describe('TakeoffListsComponent', () => {
  let component: TakeoffListsComponent;
  let fixture: ComponentFixture<TakeoffListsComponent>;

  beforeEach(async(() => {
    const itemManagerFacade = {
      setSelectedArea: jasmine.createSpy()
    }
    TestBed.configureTestingModule({
      declarations: [ TakeoffListsComponent ],
      providers: [ { provide: ItemManagerFacade, useValue: itemManagerFacade } ]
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

  it('should set the currently active area to be Takeoff Lists', () => {
    const itemManagerFacade = TestBed.get(ItemManagerFacade);

    fixture = TestBed.createComponent(TakeoffListsComponent);
    component = fixture.componentInstance;
    expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith({id:'', isItemList: false, type: AreaType.TakeoffLists});
  });
});
