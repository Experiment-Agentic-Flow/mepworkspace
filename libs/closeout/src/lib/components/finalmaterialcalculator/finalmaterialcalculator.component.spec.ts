import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmaterialcalculatorComponent } from './finalmaterialcalculator.component';

describe('FinalmaterialcalculatorComponent', () => {
  let component: FinalmaterialcalculatorComponent;
  let fixture: ComponentFixture<FinalmaterialcalculatorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmaterialcalculatorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialcalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
