import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalrentalequipmentComponent } from './finalrentalequipment.component';
import { CloseoutFacade, RentalEquipmentPricingModel } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinalrentalequipmentComponent', () => {
  let component: FinalrentalequipmentComponent;
  let fixture: ComponentFixture<FinalrentalequipmentComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    labor$: of(),
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule],
      declarations: [ FinalrentalequipmentComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        { provide: Router, useValue: mockRouter }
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

  it('should navigate correctly with onViewRentalEquipment', () => {
    spyOn(mockRouter, 'navigate');

    component.onViewRentalEquipment();

    expect(mockRouter.navigate).toHaveBeenCalled();
  });
});
