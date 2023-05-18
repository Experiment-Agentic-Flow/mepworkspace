import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { QuantityTakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';

import {
  SliderPanelComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AddTakeoffItemDetailsComponent } from './add-takeoff-item-details.component';
import { Subject, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { NgSelectComponent } from '@ng-select/ng-select';

describe('AddTakeoffItemDetailsComponent', () => {
  let component: AddTakeoffItemDetailsComponent;
  let fixture: ComponentFixture<AddTakeoffItemDetailsComponent>;

  beforeEach(async () => {
    const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
      isItemDescriptionUniqueError$: of(false),
      quantityTakeoffItemDetails$: of(null),
      takeoffItemDescription$: of("test"),
      takeoffItemTypeUpdated$: of({ value: "cable" }),
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [
        AddTakeoffItemDetailsComponent,
        MockComponent(NgSelectComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemDetailsComponent);
    component = fixture.componentInstance;
    component.takeoffItemForm = new FormGroup({});
    fixture.detectChanges();
  });

  it('should create', () => {
    component.takeoffItemForm = new FormGroup({});
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it("should update the emit new Description on Description Change", () => {
    let facade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let descSpy = spyOn(facade, "descriptionUpdated");
    let emitterSpy = spyOn(component.descriptionChanged, "emit");

    let desc = "new Desc";
    component.onDescriptionChange({ target: { value: desc } });
    expect(descSpy).toHaveBeenCalledOnceWith(desc);
    expect(emitterSpy).toHaveBeenCalledOnceWith(desc);
  });

  it("should update the updated Item type on change ", () => {
    let itemType = {
      id: '2',
      name: "type 2"
    };
    component.itemTypes = [{
      id: '1',
      name: "type 1"
    }, itemType
    ];
    let facade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
    let spy = spyOn(facade, "itemTypeUpdated");
    let emitterSpy = spyOn(component.itemTypeChanged, "emit");

    component.onItemTypeChange('2');
    expect(spy).toHaveBeenCalledOnceWith(itemType.name);
    expect(emitterSpy).toHaveBeenCalledOnceWith(itemType);
  });

});
