import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseComponent } from './request-license.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('RequestLicenseComponent', () => {
  let component: RequestLicenseComponent;
  let fixture: ComponentFixture<RequestLicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
