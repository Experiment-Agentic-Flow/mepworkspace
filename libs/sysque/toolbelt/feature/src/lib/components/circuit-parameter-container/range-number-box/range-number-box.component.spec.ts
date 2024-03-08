//THIS IS NOT USED ANYMORE, WILL BE DELETED UNTIL RELEASE

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RangeNumberBoxComponent } from './range-number-box.component';

describe('RangeNumberBoxComponent', () => {
  let component: RangeNumberBoxComponent;
  let fixture: ComponentFixture<RangeNumberBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RangeNumberBoxComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],     

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RangeNumberBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });  
});
