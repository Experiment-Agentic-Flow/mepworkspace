import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistselectorComponent } from './picklistselector.component';

xdescribe('PicklistselectorComponent', () => {
  let component: PicklistselectorComponent;
  let fixture: ComponentFixture<PicklistselectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PicklistselectorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistselectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
