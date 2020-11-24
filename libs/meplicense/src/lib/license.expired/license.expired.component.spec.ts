import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { MepLicenseConfigService } from './../config/MepLicenseConfigService';
import { LicenseExpiredComponent } from './license.expired.component';


describe('License.Expired.Component', () => {
  let component: LicenseExpiredComponent;
  let fixture: ComponentFixture<LicenseExpiredComponent>;

  const configStub: MepLicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'SUB-TRUEST-12M', product: 'TRUEST' }, { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET' }];
    },
    get trialproductSKUs() {
      return [
        { sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' },
        { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }
      ];
    }
  };

  const appApi: MepLicenseApi = <any>{
    requestTrial() { }
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LicenseExpiredComponent],
      providers: [
        { provide: MepLicenseConfigService, useFactory: () => configStub },
        { provide: MepLicenseApi, useFactory: () => appApi }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LicenseExpiredComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
