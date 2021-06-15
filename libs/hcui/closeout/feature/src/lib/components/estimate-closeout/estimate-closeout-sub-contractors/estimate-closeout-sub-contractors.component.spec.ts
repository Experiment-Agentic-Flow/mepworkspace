import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateCloseoutSubContractorsComponent } from './estimate-closeout-sub-contractors.component';

describe('EstimateCloseoutSubContractorsComponent', () => {
  let component: EstimateCloseoutSubContractorsComponent;
  let fixture: ComponentFixture<EstimateCloseoutSubContractorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimateCloseoutSubContractorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutSubContractorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
