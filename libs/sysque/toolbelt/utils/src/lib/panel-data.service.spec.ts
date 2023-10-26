/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { PanelDataService } from './panel-data.service';
describe('PanelDataService', () => {
  let service: PanelDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    });

    service = TestBed.inject(PanelDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have projectdata count', () => {
    const result = service.getprojectdata();
    result.subscribe((data) => {
      expect(data.length).toBe(3)
    });
  });

  it('should have paneldata count', () => {
    const result = service.getpaneldata();
    result.subscribe((data) => {
      expect(data.length).toBe(7)
    });
  });

  it('should have circuitdata count', () => {
    const result = service.getcircuitdata();
    result.subscribe((data) => {
      expect(data.length).toBe(27)

    });
  });
});
