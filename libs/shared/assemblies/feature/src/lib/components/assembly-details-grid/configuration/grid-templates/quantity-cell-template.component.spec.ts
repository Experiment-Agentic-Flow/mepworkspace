import { TestBed, waitForAsync } from '@angular/core/testing';
import { QuantityCellTemplateComponent } from './quantity-cell-template.component';

describe('QuantityCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [QuantityCellTemplateComponent],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(QuantityCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
