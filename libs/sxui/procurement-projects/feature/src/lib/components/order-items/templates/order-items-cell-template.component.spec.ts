import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderItemsCellTemplateComponent } from './order-items-cell-template.component';

describe('OrderItemsCellTemplateComponent', () => {
  let component: OrderItemsCellTemplateComponent;
  let fixture: ComponentFixture<OrderItemsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrderItemsCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderItemsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
