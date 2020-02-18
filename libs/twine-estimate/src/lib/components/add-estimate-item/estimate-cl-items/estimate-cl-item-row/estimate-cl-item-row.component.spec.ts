import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateClItemRowComponent } from './estimate-cl-item-row.component';
import { ElementRef } from '@angular/core';
import { EstimateTakeOffItem } from '../../add-estimate-item';

describe('EstimateClItemRowComponent', () => {
  let component: EstimateClItemRowComponent;
  let fixture: ComponentFixture<EstimateClItemRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateClItemRowComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateClItemRowComponent);
    component = fixture.componentInstance;
    component.item = new EstimateTakeOffItem();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
