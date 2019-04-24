import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmaterialdetailComponent } from './finalmaterialdetail.component';

describe('FinalmaterialdetailComponent', () => {
  let component: FinalmaterialdetailComponent;
  let fixture: ComponentFixture<FinalmaterialdetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmaterialdetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
