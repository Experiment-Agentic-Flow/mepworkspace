import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsItemContainerComponent } from './estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../estimate-wbs-item-row/estimate-wbs-item-row.component';

describe('EstimateWbsItemContainerComponent', () => {
  let component: EstimateWbsItemContainerComponent;
  let fixture: ComponentFixture<EstimateWbsItemContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateWbsItemContainerComponent,
        EstimateWbsItemRowComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
