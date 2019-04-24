import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmasterComponent } from './finalmaster.component';

describe('FinalmasterComponent', () => {
  let component: FinalmasterComponent;
  let fixture: ComponentFixture<FinalmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
