import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchicalBsComboboxComponent } from './hierarchical-bs-combobox.component';

describe('HierarchicalBsComboboxComponent', () => {
  let component: HierarchicalBsComboboxComponent;
  let fixture: ComponentFixture<HierarchicalBsComboboxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HierarchicalBsComboboxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HierarchicalBsComboboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
