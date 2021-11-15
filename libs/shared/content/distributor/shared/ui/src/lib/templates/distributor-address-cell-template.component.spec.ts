import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorAddressCellTemplateComponent } from './distributor-address-cell-template.component';

describe('DistributorAddressCellTemplateComponent', () => {
  let component: DistributorAddressCellTemplateComponent;
  let fixture: ComponentFixture<DistributorAddressCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DistributorAddressCellTemplateComponent],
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

  it('should display the concatenated address and ignore fields which are not having values', () => {
    const fixture = TestBed.createComponent(DistributorAddressCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getDistributorAddress({
      address1: 'address1',
    } as any);

    expect(result).toEqual('address1');
  });
});
