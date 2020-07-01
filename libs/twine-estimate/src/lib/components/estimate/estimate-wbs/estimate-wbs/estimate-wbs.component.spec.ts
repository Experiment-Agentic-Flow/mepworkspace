import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsComponent } from './estimate-wbs.component';

describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateWbsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
