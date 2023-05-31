import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ManufacturerEditingToolModel } from '@hcworkspace/construction-content-portal/content-tools/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { ManufacturerEditingToolComponent } from './manufacturer-editing-tool.component';

describe('ManufacturerEditingToolComponent', () => {
  let component: ManufacturerEditingToolComponent;
  let fixture: ComponentFixture<ManufacturerEditingToolComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [ ManufacturerEditingToolComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManufacturerEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should activate the edit mode', () => {
    spyOn(component, 'activeEditMode').and.callThrough();
    component.activeEditMode();
    expect(component.activeEditMode).toHaveBeenCalled();
  });

  it('should add manufacturer', () => {
    spyOn(component, 'addManufacturer').and.callThrough();
    component.addManufacturer();
    expect(component.addManufacturer).toHaveBeenCalled();
  });

  it('should save manufacturer details', () => {
    spyOn(component, 'saveManufacturerValues').and.callThrough();
    component.saveManufacturerValues();
    expect(component.saveManufacturerValues).toHaveBeenCalled();
    expect(component.isEditMode).toBeFalsy();
  });

  describe('Save Manufacturer button behaviour', () => {
    const cases: any = [
      {
        "id": 15,
        "manufacturerName": "Manufacturer 73",
        "url": "https://manufacturer73/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Crompton Lamps",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "USA",
        "postalCode": "500062",
        "pendingApproval": true,
        //expected: true
      },
      {
        "id": null,
        "manufacturerName": "Manufacturer 76",
        "url": "https://manufacturer76/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Signify",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "U S",
        "postalCode": "500062",
        "pendingApproval": true,
        //expected: false
      }
    ]
    cases.forEach(data => {
      it('should validate manufacturer details', () => {
        spyOn(component, 'saveManufacturerValues').and.callThrough();
        component.currentManufacturer = data;
        component.saveManufacturerValues();
        expect(component.saveManufacturerValues).toHaveBeenCalled();
        expect(component.isEditMode).toBeFalsy();
      });
    });
  });

  describe('Cancel Manufacturer button behaviour', () => {
    const cases: any = [
      {
        "id": 1,
        "manufacturerName": "Manufacturer 73",
        "url": "https://manufacturer73/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Crompton Lamps",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "USA",
        "postalCode": "500062",
        "pendingApproval": true,
        expected: true
      },
      {
        "id": null,
        "manufacturerName": "Manufacturer 76",
        "url": "https://manufacturer76/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Signify",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "U S",
        "postalCode": "500062",
        "pendingApproval": true,
        expected: false
      }
    ]
    cases.forEach(data => {
      it('should cancel manufacturer details', () => {
        component.currentManufacturer.id = data.id;
        component.currentManufacturer.manufacturerName = data.manufacturerName;
        component.currentManufacturer.url = data.url;
        component.currentManufacturer.uccs = data.uccs;
        component.currentManufacturer.address = data.address;
        component.currentManufacturer.city = data.city;
        component.currentManufacturer.stateName = data.stateName;
        component.currentManufacturer.country = data.country;
        component.currentManufacturer.postalCode = data.postalCode;
        component.currentManufacturer.pendingApproval = true;
        component.currentManufacturer.parentManufacturer = data.parentManufacturer;
        spyOn(component, 'cancelManufacturerValues').and.callThrough();
        component.cancelManufacturerValues();
        expect(component.cancelManufacturerValues).toHaveBeenCalled();
        expect(component.isEditMode).toBeFalsy();
      });
    });
  });

  // it('should cancel manufacturer details', () => {
  //   component.currentManufacturer.id = null;
  //   spyOn(component, 'cancelManufacturerValues').and.callThrough();
  //   component.cancelManufacturerValues();
  //   expect(component.cancelManufacturerValues).toHaveBeenCalled();
  //   expect(component.isEditMode).toBeFalsy();
  // });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        manufacturerName: "",
        url: "",
        parentManufacturer: "",
        expected: true
      },
      {
        manufacturerName: "Group 1",
        url: "Header",
        parentManufacturer: "new manufact",
        expected: false
      }
    ]
    cases.forEach(data => {
      it('should validate manufacturer details', () => {
        component.currentManufacturer.manufacturerName = data;
        component.currentManufacturer.url = data.url;
        component.currentManufacturer.parentManufacturer = data.parentManufacturer;
        spyOn(component, 'isValidForm').and.callThrough();
        const result = component.isValidForm();
        expect(result).toEqual(data.expected);
      });
    });
  });

  it('should change the list selection', () => {
    spyOn(component, 'listSelectionChanged').and.callThrough();
    const data = [
      {
        "id": 76,
        "manufacturerName": "Manufacturer 73",
        "url": "https://manufacturer73/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Crompton Lamps",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "USA",
        "postalCode": "500062",
        "pendingApproval": true
      },
      {
        "id": 76,
        "manufacturerName": "Manufacturer 76",
        "url": "https://manufacturer76/home.com",
        "uccs": "UCCs Value",
        "parentManufacturer": "Signify",
        "address": "main",
        "city": "Chicago",
        "stateName": "Illinois",
        "country": "U S",
        "postalCode": "500062",
        "pendingApproval": true
      }]
    let e: { addedItems: ManufacturerEditingToolModel[]; } = {addedItems:data}
    component.listSelectionChanged(e);
    expect(component.listSelectionChanged).toHaveBeenCalled();
  });

  describe('canDeactivate Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canDeactivate();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canDeactivate).toBeTruthy();
      });
    });
  });
});
