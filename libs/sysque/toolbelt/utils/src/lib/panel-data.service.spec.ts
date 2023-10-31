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

  it('should have project data count', () => {
    const result = service.GetProjectData();
    result.subscribe((data) => {
      expect(data.length).toBe(3)
    });
  });

  it('should have panel data count', () => {
    const result = service.GetPanelData();
    result.subscribe((data) => {
      expect(data.length).toBe(7)
    });
  });

  it('should have circuit data count', () => {
    const result = service.GetCircuitData();
    result.subscribe((data) => {
      expect(data.length).toBe(27)

    });
  });
});
