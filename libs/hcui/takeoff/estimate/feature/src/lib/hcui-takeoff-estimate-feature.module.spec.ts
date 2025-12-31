import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';

jest.mock('@hcworkspace/hcui/typicals/feature', () => {
  const { Component } = require('@angular/core');

  @Component({
    selector: 'mep-typical-dropdown',
    template: '',
    standalone: true,
  })
  class MockTypicalDropdownComponent {}

  return {
    TypicalDropdownComponent: MockTypicalDropdownComponent,
  };
});

describe('HcuiTakeoffEstimateFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateFeatureModule],
    }).compileComponents();
  });
  it('should create', () => {
    expect(HcuiTakeoffEstimateFeatureModule).toBeDefined();
  });
});
