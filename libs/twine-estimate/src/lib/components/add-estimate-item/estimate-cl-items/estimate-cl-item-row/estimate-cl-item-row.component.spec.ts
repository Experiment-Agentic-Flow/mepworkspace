import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateClItemRowComponent } from './estimate-cl-item-row.component';

describe('EstimateClItemRowComponent', () => {
  let component: EstimateClItemRowComponent;
  let fixture: ComponentFixture<EstimateClItemRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateClItemRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateClItemRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
