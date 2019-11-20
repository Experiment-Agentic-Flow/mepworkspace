import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ScheduleItemsListComponent } from './scheduleitems-list.component';

describe('ScheduleItemsListComponent', () => {
  let component: ScheduleItemsListComponent;
  let fixture: ComponentFixture<ScheduleItemsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ScheduleItemsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleItemsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});