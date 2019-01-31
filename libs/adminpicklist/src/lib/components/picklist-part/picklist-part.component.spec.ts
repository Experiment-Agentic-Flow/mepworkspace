import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistPartComponent as PicklistPartComponent } from './picklist-part.component';

describe('PicklistPartsComponent', () => {
  let component: PicklistPartComponent;
  let fixture: ComponentFixture<PicklistPartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PicklistPartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
