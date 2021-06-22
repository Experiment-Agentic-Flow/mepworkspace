import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateCloseoutGeneralExpensesComponent } from './estimate-closeout-general-expenses.component';

describe('EstimateCloseoutGeneralExpensesComponent', () => {
  let component: EstimateCloseoutGeneralExpensesComponent;
  let fixture: ComponentFixture<EstimateCloseoutGeneralExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimateCloseoutGeneralExpensesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
