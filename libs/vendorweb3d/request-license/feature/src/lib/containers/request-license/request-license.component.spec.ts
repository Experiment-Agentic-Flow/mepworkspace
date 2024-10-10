import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseComponent } from './request-license.component';
import { PAGE_MODE_FORM, PAGE_MODE_SUCCESS } from '@hcworkspace/vendorweb3d/request-license/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('RequestLicenseComponent', () => {
  let component: RequestLicenseComponent;
  let fixture: ComponentFixture<RequestLicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestLicenseComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have initial pageMode as PAGE_MODE_FORM', () => {
    expect(component.pageMode).toBe(PAGE_MODE_FORM);
  });

  it('should change pageMode to PAGE_MODE_SUCCESS on form submit', () => {
    component.onFormSubmit();
    expect(component.pageMode).toBe(PAGE_MODE_SUCCESS);
  });
});
