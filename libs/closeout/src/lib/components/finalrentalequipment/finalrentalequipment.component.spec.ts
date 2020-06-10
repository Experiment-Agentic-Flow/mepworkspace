import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalrentalequipmentComponent } from './finalrentalequipment.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { RentalEquipmentPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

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
      imports: [ DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      declarations: [ FinalrentalequipmentComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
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

  it('should emit with onDataChange call', () => {
    spyOn(component.rentalEquipmentChanged, 'emit');
    component.onDataChange({});
    expect(component.rentalEquipmentChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {

    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement("div");
    const mockEl = document.createElement("input");
    mockEl.className = "dx-texteditor-input";
    mockEl.value = "testword";
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({element: mockParentEl});

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
