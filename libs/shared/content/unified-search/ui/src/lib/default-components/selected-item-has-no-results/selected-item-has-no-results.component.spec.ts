import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectedItemHasNoResultsComponent } from './selected-item-has-no-results.component';

describe('SelectedItemHasNoResultsComponent', () => {
  let component: SelectedItemHasNoResultsComponent;
  let fixture: ComponentFixture<SelectedItemHasNoResultsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SelectedItemHasNoResultsComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectedItemHasNoResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
