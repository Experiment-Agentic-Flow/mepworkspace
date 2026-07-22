import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerSelectComponent } from './customer-select.component';
import { IdentityService } from '../../services/identity.service';
import { MockIdentityService } from '../../../testing/mocks/mock-identity-service';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { StateService } from '../../services/state.service';
import { AccountViewModel } from '../../models/responses/account-view-model';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { of, throwError } from 'rxjs';

describe('CustomerSelectComponent', () => {
  let component: CustomerSelectComponent;
  let fixture: ComponentFixture<CustomerSelectComponent>;

  const customerList = [
    {
      customerName: 'customerA',
      customerSource: 'EMS',
      snowflakeId: 12345,
      isLicensed: false,
    },
    {
      customerName: 'customerA',
      customerSource: 'LMP',
      snowflakeId: 12345,
      isLicensed: true,
    },
  ] as AccountViewModel[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerSelectComponent],
      providers: [
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: StateService, useClass: MockStateService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerSelectComponent);
    component = fixture.componentInstance;

    component.companies = customerList;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set a selection when the user picks', () => {
    component.pick(customerList[0]);
    expect(component.selection).not.toBeNull();
  });

  it('call licensing for an EMS customer and set isLicensed true if the call succeeds', async () => {
    component.pick(customerList[0]);
    component.select();
    expect(component.selection.isLicensed).toEqual(true);
  });

  it('not call licensing for an LMP customer and set isLicensed true if the call succeeds', async () => {
    component.pick(customerList[1]);
    component.select();
    expect(component.selection.isLicensed).toEqual(true);
  });

  it('call licensing for an EMS customer and set isLicensed false if the call fails', async () => {
    jest.spyOn(component.identityService, 'createLicenseRequest').mockReturnValue(of(false));
    component.pick(customerList[0]);
    component.select();
    expect(component.selection.isLicensed).toEqual(false);
  });

  it('call licensing for an EMS customer and emit an error if the call errors', async () => {
    jest.spyOn(component.identityService, 'createLicenseRequest').mockReturnValue(throwError({ status: 500 }));
    component.pick(customerList[0]);
    component.select();
    expect(component.selection.isLicensed).toEqual(false);
  });
});
