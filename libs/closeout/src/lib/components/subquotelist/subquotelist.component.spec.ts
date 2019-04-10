import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubquotelistComponent } from './subquotelist.component';

describe('SubquotelistComponent', () => {
  let component: SubquotelistComponent;
  let fixture: ComponentFixture<SubquotelistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubquotelistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquotelistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
