import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RequestLicenseHeaderComponent } from './request-license-header.component';

describe('RequestLicenseHeaderComponent', () => {
  let component: RequestLicenseHeaderComponent;
  let fixture: ComponentFixture<RequestLicenseHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseHeaderComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
