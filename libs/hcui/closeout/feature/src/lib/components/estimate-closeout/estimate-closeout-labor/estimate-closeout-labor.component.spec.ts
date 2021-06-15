import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateCloseoutLaborComponent } from './estimate-closeout-labor.component';

describe('EstimateCloseoutLaborComponent', () => {
  let component: EstimateCloseoutLaborComponent;
  let fixture: ComponentFixture<EstimateCloseoutLaborComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimateCloseoutLaborComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
