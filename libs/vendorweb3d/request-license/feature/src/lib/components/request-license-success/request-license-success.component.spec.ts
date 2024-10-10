import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseSuccessComponent } from './request-license-success.component';

describe('RequestLicenseSuccessComponent', () => {
  let component: RequestLicenseSuccessComponent;
  let fixture: ComponentFixture<RequestLicenseSuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseSuccessComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
