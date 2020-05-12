import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateClItemRowComponent } from './estimate-cl-item-row.component';
import { AddEstimateTakeOffItem } from '../../../../models/estimate-model';

describe('EstimateClItemRowComponent', () => {
  let component: EstimateClItemRowComponent;
  let fixture: ComponentFixture<EstimateClItemRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateClItemRowComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateClItemRowComponent);
    component = fixture.componentInstance;
    component.item = new AddEstimateTakeOffItem();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
