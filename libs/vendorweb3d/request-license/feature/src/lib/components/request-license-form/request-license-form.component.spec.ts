import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseFormComponent } from './request-license-form.component';

describe('RequestLicenseFormComponent', () => {
  let component: RequestLicenseFormComponent;
  let fixture: ComponentFixture<RequestLicenseFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
