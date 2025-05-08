import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsComponent } from './uploads.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('UploadsComponent', () => {
  let component: UploadsComponent;
  let fixture: ComponentFixture<UploadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UploadsComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
