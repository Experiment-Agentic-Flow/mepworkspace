jest.mock('@hcworkspace/shared/estimating/graphical-takeoff/data-access', () => ({
  SharedGraphicalTakeoffFacade: class SharedGraphicalTakeoffFacade {},
  LinkedViewService: class LinkedViewService {},
}));

import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffAssembliesDataAccessModule } from './hcui-takeoff-assemblies-data-access.module';

describe('HcuiTakeoffAssembliesDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffAssembliesDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffAssembliesDataAccessModule).toBeDefined();
  });
});
