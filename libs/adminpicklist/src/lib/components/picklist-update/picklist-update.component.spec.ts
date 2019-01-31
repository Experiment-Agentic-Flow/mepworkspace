import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistUpdateComponent } from './picklist-update.component';

describe('PicklistUpdateComponent', () => {
  let component: PicklistUpdateComponent;
  let fixture: ComponentFixture<PicklistUpdateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PicklistUpdateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistUpdateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
