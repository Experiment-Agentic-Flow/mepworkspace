import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupItemSelectorComponent } from './group-item-selector.component';

describe('GroupItemSelectorComponent', () => {
  let component: GroupItemSelectorComponent;
  let fixture: ComponentFixture<GroupItemSelectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GroupItemSelectorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupItemSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
