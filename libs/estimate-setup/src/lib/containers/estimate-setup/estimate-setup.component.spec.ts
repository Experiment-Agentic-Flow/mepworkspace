import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateSetupComponent } from './estimate-setup.component';

describe('EstimateSetupComponent', () => {
  let component: EstimateSetupComponent;
  let fixture: ComponentFixture<EstimateSetupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateSetupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
