import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ByeworldComponent } from './byeworld.component';

describe('ByeworldComponent', () => {
  let component: ByeworldComponent;
  let fixture: ComponentFixture<ByeworldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ByeworldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ByeworldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
