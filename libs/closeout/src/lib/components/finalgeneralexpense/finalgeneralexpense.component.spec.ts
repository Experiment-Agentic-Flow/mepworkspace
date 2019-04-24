import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalgeneralexpenseComponent } from './finalgeneralexpense.component';

describe('FinalgeneralexpenseComponent', () => {
  let component: FinalgeneralexpenseComponent;
  let fixture: ComponentFixture<FinalgeneralexpenseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalgeneralexpenseComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalgeneralexpenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
