/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { MenuEstimatesConfig } from './menu-estimates-config';

describe('MenuEstimatesConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuEstimatesConfig],
    });
  });

  it('should ...', inject([MenuEstimatesConfig], (service: MenuEstimatesConfig) => {
    expect(service).toBeTruthy();
  }));
});
