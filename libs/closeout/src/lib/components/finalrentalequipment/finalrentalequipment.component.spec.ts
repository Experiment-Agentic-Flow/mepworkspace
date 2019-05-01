import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalrentalequipmentComponent } from './finalrentalequipment.component';
import { CloseoutFacade, RentalEquipmentPricingModel } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('FinalrentalequipmentComponent', () => {
  let component: FinalrentalequipmentComponent;
  let fixture: ComponentFixture<FinalrentalequipmentComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    labor$: of(),
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ FinalrentalequipmentComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    const dummyRentalEquipmentPricingModel: RentalEquipmentPricingModel = {
      subtotal: 0,
        adjustment:  0,
        total:  0,
    }

    fixture = TestBed.createComponent(FinalrentalequipmentComponent);
    component = fixture.componentInstance;
    component.rentalEquipmentPricingModel = dummyRentalEquipmentPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
