import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsItemRowComponent } from './estimate-wbs-item-row.component';

describe('EstimateWbsItemRowComponent', () => {
  let component: EstimateWbsItemRowComponent;
  let fixture: ComponentFixture<EstimateWbsItemRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateWbsItemRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
