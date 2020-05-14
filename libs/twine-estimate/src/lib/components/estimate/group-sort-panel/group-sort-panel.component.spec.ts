import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupSortPanelComponent } from './group-sort-panel.component';

describe('GroupSortPanelComponent', () => {
  let component: GroupSortPanelComponent;
  let fixture: ComponentFixture<GroupSortPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GroupSortPanelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
