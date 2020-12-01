import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionGroupingComponent } from './selection-grouping.component';

describe('SelectionGroupingComponent', () => {
  let component: SelectionGroupingComponent;
  let fixture: ComponentFixture<SelectionGroupingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SelectionGroupingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionGroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
