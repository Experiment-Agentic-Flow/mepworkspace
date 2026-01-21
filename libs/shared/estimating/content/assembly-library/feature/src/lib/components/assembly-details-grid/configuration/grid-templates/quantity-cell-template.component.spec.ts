import { TestBed, waitForAsync } from '@angular/core/testing';
import { QuantityCellTemplateComponent } from './quantity-cell-template.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('QuantityCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [QuantityCellTemplateComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    TestBed.overrideComponent(QuantityCellTemplateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(QuantityCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
