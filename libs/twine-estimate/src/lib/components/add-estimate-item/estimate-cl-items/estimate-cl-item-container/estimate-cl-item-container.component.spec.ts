import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateClItemContainerComponent } from './estimate-cl-item-container.component';

describe('EstimateClItemContainerComponent', () => {
  let component: EstimateClItemContainerComponent;
  let fixture: ComponentFixture<EstimateClItemContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimateClItemContainerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateClItemContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
