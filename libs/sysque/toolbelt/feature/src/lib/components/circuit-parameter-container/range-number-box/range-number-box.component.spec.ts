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

  it('should decrement rangeValue by 1 when onClick is called', () => {
    component.rangeValue = 5;
    component.rangeDownClick.onClick();
    expect(component.rangeValue).toEqual(4);
  });
  
  it('should increment rangeValue by 1 when onClick is called', () => {
    component.rangeValue = 5;
    component.rangeUpClick.onClick();
    expect(component.rangeValue).toEqual(6);
  });

});
