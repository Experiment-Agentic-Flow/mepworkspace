import { TestBed } from '@angular/core/testing';

import { ColorSelectorService } from './colorselector.service';

describe('ColorselectorService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: ColorSelectorService = TestBed.get(ColorSelectorService);
    expect(service).toBeTruthy();
  });
});
