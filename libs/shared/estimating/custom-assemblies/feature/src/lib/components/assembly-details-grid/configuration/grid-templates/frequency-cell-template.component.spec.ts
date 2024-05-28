import { TestBed, waitForAsync } from '@angular/core/testing';
import { FrequencyCellTemplateComponent } from './frequency-cell-template.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('FrequencyCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FrequencyCellTemplateComponent],
    }).compileComponents();
    
    TestBed.overrideComponent(FrequencyCellTemplateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FrequencyCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
