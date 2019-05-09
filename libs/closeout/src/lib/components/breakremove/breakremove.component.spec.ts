import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakremoveComponent } from './breakremove.component';

describe('BreakremoveComponent', () => {
  let component: BreakremoveComponent;
  let fixture: ComponentFixture<BreakremoveComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakremoveComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
