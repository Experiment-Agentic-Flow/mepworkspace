import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectSystemComponent } from './select-system.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SelectSystemComponent', () => {
  let component: SelectSystemComponent;
  let fixture: ComponentFixture<SelectSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectSystemComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(SelectSystemComponent);
    component = fixture.componentInstance;
    component.placeholder= "System";
    component.showClearButton = true;
    component.disabled = false;
    component.key = null;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
