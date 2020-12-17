import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkBreakdownSelectionComponent } from './work-breakdown-selection.component';

describe('WorkBreakdownSelectionComponent', () => {
  let component: WorkBreakdownSelectionComponent;
  let fixture: ComponentFixture<WorkBreakdownSelectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkBreakdownSelectionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkBreakdownSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
