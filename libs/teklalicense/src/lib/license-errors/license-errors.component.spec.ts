import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseErrorsComponent } from './license-errors.component';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';


describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {


    const appApi: TeklaLicenseApi = <any> {
      requestTrial() {}
    }

    TestBed.configureTestingModule({
      declarations: [ LicenseErrorsComponent ],
      providers: [
         { provide : TeklaLicenseApi, useFactory: () => appApi }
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
