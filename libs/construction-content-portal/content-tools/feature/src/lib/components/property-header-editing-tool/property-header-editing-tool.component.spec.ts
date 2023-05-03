import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyHeaderEditingToolComponent } from './property-header-editing-tool.component';

describe('PropertyHeaderEditingToolComponent', () => {
  let component: PropertyHeaderEditingToolComponent;
  let fixture: ComponentFixture<PropertyHeaderEditingToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PropertyHeaderEditingToolComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyHeaderEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
