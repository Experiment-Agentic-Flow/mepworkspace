import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyValueEditingToolComponent } from './property-value-editing-tool.component';

describe('PropertyValueEditingToolComponent', () => {
  let component: PropertyValueEditingToolComponent;
  let fixture: ComponentFixture<PropertyValueEditingToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PropertyValueEditingToolComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyValueEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
