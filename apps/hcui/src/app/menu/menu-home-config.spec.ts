/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuHomeConfig],
    });
  });

  it('should ...', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));
});
