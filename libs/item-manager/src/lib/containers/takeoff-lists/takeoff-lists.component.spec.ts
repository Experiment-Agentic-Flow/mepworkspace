import { async, TestBed } from '@angular/core/testing';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from '../../components/itemmanagermodal/itemmanagermodal.component';


describe('TakeoffListsComponent', () => {

  beforeEach(async(() => {
    const itemManagerFacade = {
      setSelectedArea: jasmine.createSpy()
    }
    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule, 
        DxPopupModule, 
        FormsModule ],
      declarations: [ 
        TakeoffListsComponent, 
        ItemManagerModalComponent ],
      providers: [ 
        { provide: ItemManagerFacade, useValue: itemManagerFacade } 
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
 
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  it('should set the currently active area to be Takeoff Lists', () => {
    // const itemManagerFacade = TestBed.get(ItemManagerFacade);
    
    // const fixture = TestBed.createComponent(TakeoffListsComponent);
    // const component = fixture.componentInstance;
    
  });
});
