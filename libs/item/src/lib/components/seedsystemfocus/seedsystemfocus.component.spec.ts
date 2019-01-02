import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedsystemfocusComponent } from './seedsystemfocus.component';

describe('SeedsystemfocusComponent', () => {
  let component: SeedsystemfocusComponent;
  let fixture: ComponentFixture<SeedsystemfocusComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SeedsystemfocusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeedsystemfocusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
