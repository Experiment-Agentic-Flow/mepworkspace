import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterTakeoffComponent } from './filter-takeoff.component';
import { DxDropDownBoxModule, DxTreeViewModule } from 'node_modules/devextreme-angular';

describe('FilterTakeoffComponent', () => {
  let component: FilterTakeoffComponent;
  let fixture: ComponentFixture<FilterTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FilterTakeoffComponent ],
      imports: [DxDropDownBoxModule, DxTreeViewModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
