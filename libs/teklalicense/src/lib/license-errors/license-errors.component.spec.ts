import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseErrorsComponent } from './license-errors.component';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {

    const appApi: TeklaLicenseApi = <any>{
      get customerError$() {
        return of(undefined);
      },
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [LicenseErrorsComponent],
      providers: [
        { provide: TeklaLicenseApi, useFactory: () => appApi }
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

  it('should check ngOnInit calls - customer error', () => {
    let teklaLicenseApi = TestBed.get(TeklaLicenseApi);
    let customerError = spyOnProperty(teklaLicenseApi, 'customerError$', 'get');
    customerError.and.returnValue(of({ error: "Error - Status:NotAcceptable" }));
    component.ngOnInit();
    expect(teklaLicenseApi.customerError$).toBeDefined();
  });
});
