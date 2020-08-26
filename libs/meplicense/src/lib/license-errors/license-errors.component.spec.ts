import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseErrorsComponent } from './license-errors.component';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {
    const appApi: MepLicenseApi = <any>{
      requestTrial() { }
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [LicenseErrorsComponent],
      providers: [
        { provide: MepLicenseApi, useFactory: () => appApi },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LicenseErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
