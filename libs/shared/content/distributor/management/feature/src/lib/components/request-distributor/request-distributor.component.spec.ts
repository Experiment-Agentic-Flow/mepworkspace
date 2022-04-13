import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RequestDistributorComponent } from './request-distributor.component';

describe('RequestDistributorComponent', () => {
  let component: RequestDistributorComponent;
  let fixture: ComponentFixture<RequestDistributorComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const translocoServiceStub: TranslocoService = <any>{ translate() {} };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestDistributorComponent],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestDistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should support form control get methods', () => {
    expect(component.companyNameControl).toBeTruthy();
    expect(component.branchControl).toBeTruthy();
    expect(component.addressControl).toBeTruthy();
    expect(component.cityControl).toBeTruthy();
    expect(component.stateControl).toBeTruthy();
    expect(component.postalCodeControl).toBeTruthy();
    expect(component.countryControl).toBeTruthy();
    expect(component.suppFirstNameControl).toBeTruthy();
    expect(component.suppLastNameControl).toBeTruthy();
    expect(component.suppPhoneControl).toBeTruthy();
    expect(component.suppPhoneExtControl).toBeTruthy();
    expect(component.suppEmailControl).toBeTruthy();
    expect(component.myFirstNameControl).toBeTruthy();
    expect(component.myLastNameControl).toBeTruthy();
    expect(component.myPhoneControl).toBeTruthy();
    expect(component.myPhoneExtControl).toBeTruthy();
    expect(component.myEmailControl).toBeTruthy();
    expect(component.suppAccNoControl).toBeTruthy();
    expect(component.supplierMsgControl).toBeTruthy();
  });

  it('should support 3 countries (USA/Canada/UK)', () => {
    expect(component.countries.length).toEqual(3);
    expect(component.countries[0].value).toEqual('USA');
    expect(component.countries[1].value).toEqual('Canada');
    expect(component.countries[2].value).toEqual('UK');
  });
});
