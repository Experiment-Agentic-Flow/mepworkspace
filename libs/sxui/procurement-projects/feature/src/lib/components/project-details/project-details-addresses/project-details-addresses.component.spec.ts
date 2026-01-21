import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectDetailsAddressesComponent } from './project-details-addresses.component';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';

describe('ProjectDetailsAddressesComponent', () => {
  let component: ProjectDetailsAddressesComponent;
  let fixture: ComponentFixture<ProjectDetailsAddressesComponent>;

  const mockAddress = {
    address: {
      address1: 'address',
      address2: 'address-line-2',
      city: 'city',
      country: 'country',
      stateProvince: 'state',
      postalCode: 'postal-code',
    },
  } as AddressResponse;

  beforeEach(async () => {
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
      declarations: [ProjectDetailsAddressesComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDetailsAddressesComponent);
    component = fixture.componentInstance;
    component.addressResponse = mockAddress;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set showMore to false', () => {
    component.showMoreClick();
    expect(component.showMore).toBeFalse();
  });

  it('should setEditAddressPopupVisible', () => {
    component.setEditAddressPopupVisible(true);
    expect(component.editAddressPopupVisible).toBeTrue();
  });
});
