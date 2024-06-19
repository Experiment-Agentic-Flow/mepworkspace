import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EditProjectAddressPopupComponent } from './edit-project-address-popup.component';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { StateService } from '@hcworkspace/shared/platform/projects/feature';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('EditProjectAddressPopupComponent', () => {
  let component: EditProjectAddressPopupComponent;
  let fixture: ComponentFixture<EditProjectAddressPopupComponent>;
  let projectsFacade: ProjectsFacade;
  let stateService: StateService;

  const mockAddress = {
    address: {
      address1: 'address1',
      address2: 'address2',
      city: 'city',
      country: 'country',
      stateProvince: 'stateProvince',
      postalCode: 'postal-code',
    },
  } as AddressResponse;

  const addressRequest = {
    address1: mockAddress.address.address1,
    address2: mockAddress.address.address2,
    city: mockAddress.address.city,
    stateProvince: mockAddress.address.stateProvince,
    postalCode: mockAddress.address.postalCode,
    country: mockAddress.address.country,
  };

  beforeEach(async () => {
    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: of(<any>{ id: 'test' }),
    });

    stateService = MockService(StateService, {
      userId$: of('userId'),
      isProjectAddressVisible$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [EditProjectAddressPopupComponent],
      providers: [
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditProjectAddressPopupComponent);
    component = fixture.componentInstance;
    component.addressResponse = mockAddress;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set loadedAddress on input property changes', () => {
    component.ngOnChanges({
      addressResponse: {
        currentValue: mockAddress.address,
        isFirstChange: () => true,
        firstChange: true,
        previousValue: null,
      },
    });
    console.log(component.loadedAddress, 'jkhjkjkkjhjkhjkhkjhkjhkj');
    expect(component.loadedAddress).toEqual(addressRequest);
  });

  it('should update address and close popup on save', () => {
    const updateAddressSpy = spyOn(component as any, 'updateAddress');
    const onCloseSpy = spyOn(component, 'onClose');

    component.onSave();

    expect(updateAddressSpy).toHaveBeenCalled();
    expect(onCloseSpy).toHaveBeenCalled();
  });

  it('should update address', () => {
    spyOn(projectsFacade, 'updateAddress');
    component.addressUuid = 'address-id';
    component.civicAddressComponent = {
      civicAddressForm: <any>{
        valid: true,
        value: addressRequest,
      },
    } as any;

    (component as any).updateAddress();

    expect(projectsFacade.updateAddress).toHaveBeenCalledWith('address-id', mockAddress.address, 'test');
  });

  it('should emit closePopup emitter', () => {
    const emitSpy = spyOn(component.closePopup, 'emit');

    component.onClose();

    expect(emitSpy).toHaveBeenCalled();
  });
});
