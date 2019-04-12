import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubquoteComponent } from './subquote.component';

describe('SubquoteComponent', () => {
  let component: SubquoteComponent;
  let fixture: ComponentFixture<SubquoteComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubquoteComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
