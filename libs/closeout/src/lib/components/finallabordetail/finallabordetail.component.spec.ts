import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinallabordetailComponent } from './finallabordetail.component';

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinallabordetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallabordetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
