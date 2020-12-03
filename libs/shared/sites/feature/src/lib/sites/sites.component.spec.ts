import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { using } from 'jasmine-test-cases';
import { SitesComponent } from './sites.component';

describe('SitesComponent', () => {
  let component: SitesComponent;
  let fixture: ComponentFixture<SitesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SitesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
  .cases(['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'], ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'Countryity'], [null, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'])
  .it('should compose site address from all address details', (addressLine1, addressLine2, city, stateProvinceRegion, zipPostalCode, country) => {
    const site = { addressLine1: addressLine1, addressLine2: addressLine2, city: city, stateProvinceRegion: stateProvinceRegion, zipPostalCode: zipPostalCode, country: country};
    const expectedAddress = [addressLine1, addressLine2, city, stateProvinceRegion, zipPostalCode, country].filter(Boolean).join(', ');

    const name = component.composeSiteAddress(site as any);

    expect(name).toEqual(expectedAddress);
  });
});
