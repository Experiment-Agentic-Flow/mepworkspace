import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterGroupingEditToolbarComponent } from './filter-grouping-edit-toolbar.component';

describe('FilterGroupingEditComponent', () => {
  let component: FilterGroupingEditToolbarComponent;
  let fixture: ComponentFixture<FilterGroupingEditToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FilterGroupingEditToolbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterGroupingEditToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
