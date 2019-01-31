import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagePicklistComponent } from './manage-picklist.component';

describe('ManagePicklistComponent', () => {
  let component: ManagePicklistComponent;
  let fixture: ComponentFixture<ManagePicklistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ManagePicklistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManagePicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
