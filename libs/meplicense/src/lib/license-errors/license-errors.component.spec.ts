import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseErrorsComponent } from './license-errors.component';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';


describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {


    const appApi: MepLicenseApi = <any> {
      requestTrial() {}
    }

    TestBed.configureTestingModule({
      declarations: [ LicenseErrorsComponent ],
      providers: [
         { provide : MepLicenseApi, useFactory: () => appApi }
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
