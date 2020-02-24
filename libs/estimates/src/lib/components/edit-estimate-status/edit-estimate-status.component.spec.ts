import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditEstimateStatusComponent } from './edit-estimate-status.component';

describe('EditEstimateStatusComponent', () => {
  let component: EditEstimateStatusComponent;
  let fixture: ComponentFixture<EditEstimateStatusComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditEstimateStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
