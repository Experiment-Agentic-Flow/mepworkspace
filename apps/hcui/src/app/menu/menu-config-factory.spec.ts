/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { MenuConfigFactory } from './menu-config-factory';

describe('MenuConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuConfigFactory],
    });
  });

  it('should ...', inject([MenuConfigFactory], (service: MenuConfigFactory) => {
    expect(service).toBeTruthy();
  }));
});
