import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseSuccessComponent } from './request-license-success.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('RequestLicenseSuccessComponent', () => {
  let component: RequestLicenseSuccessComponent;
  let fixture: ComponentFixture<RequestLicenseSuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseSuccessComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
