import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorAddressCellTemplateComponent } from './distributor-address-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('DistributorAddressCellTemplateComponent', () => {
  let component: DistributorAddressCellTemplateComponent;
  let fixture: ComponentFixture<DistributorAddressCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DistributorAddressCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the concatenated address', () => {
    const fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getDistributorAddress({
      address1: 'address1',
      address2: 'address2',
      city: 'city',
      stateProvince: 'stateProvince',
      postalCode: 'postalCode',
    } as any);

    expect(result).toEqual('address1, address2, city, stateProvince postalCode');
  });

  it('should display the concatenated address after ignoring empty or undefined values', () => {
    const fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getDistributorAddress({
      address1: 'address1',
      address2: undefined,
      city: '',
      postalCode: 'postalCode',
    } as any);

    expect(result).toEqual('address1 postalCode');
  });

  it('should show postal code as address if only postal code value is available', () => {
    const fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getDistributorAddress({
      postalCode: 'postalCode',
    } as any);

    expect(result).toEqual('postalCode');
  });

  it('should return empty address if no address values are available', () => {
    const fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getDistributorAddress({} as any);

    expect(result).toEqual('');
  });
});
