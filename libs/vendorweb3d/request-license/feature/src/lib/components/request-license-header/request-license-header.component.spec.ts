import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseHeaderComponent } from './request-license-header.component';

describe('RequestLicenseHeaderComponent', () => {
  let component: RequestLicenseHeaderComponent;
  let fixture: ComponentFixture<RequestLicenseHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseHeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
