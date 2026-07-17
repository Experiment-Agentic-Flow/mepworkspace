import { TestBed } from '@angular/core/testing';
import { of, take } from 'rxjs';
import {
  SharedGraphicalTakeoffConfig,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';

import { GraphicalTakeoffCalculatorToggler } from './graphical-takeoff-calculator-toggler';
import { provideEcuiSharedGraphicalTakeoffConfig } from './shared-graphical-takeoff-config-provider';

describe('provideEcuiSharedGraphicalTakeoffConfig', () => {
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedGraphicalTakeoffConfig: SharedGraphicalTakeoffConfig;
  let toggler: GraphicalTakeoffCalculatorToggler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideEcuiSharedGraphicalTakeoffConfig(),
        {
          provide: TranslocoService,
          useValue: {
            selectTranslate: () => of('[Takeoff Calculator]'),
          },
        },
      ],
    });

    sharedGraphicalTakeoffFeatures = TestBed.inject(SharedGraphicalTakeoffFeatures);
    sharedGraphicalTakeoffConfig = TestBed.inject(SharedGraphicalTakeoffConfig);
    toggler = TestBed.inject(GraphicalTakeoffCalculatorToggler);
  });

  describe('areaTool', () => {
    it('should enable area tool and multi page features', () => {
      expect(sharedGraphicalTakeoffFeatures.areaTool()).toBe(true);
      expect(sharedGraphicalTakeoffFeatures.multiPage()).toBe(true);
    });
  });

  describe('showAutoOpenAnnotationDetails', () => {
    it('should disable annotation details auto-open', () => {
      expect(sharedGraphicalTakeoffFeatures.showAutoOpenAnnotationDetails()).toBe(false);
    });
  });

  describe('customWorkflowToolbarButtons', () => {
    it('should provide the ecui takeoff calculator toolbar button', () => {
      const [button] = sharedGraphicalTakeoffConfig.customWorkflowToolbarButtons();

      expect(button.id).toBe('ecuiTakeoffCalculator');
      expect(button.dataTestId).toBe('ecuiTakeoffCalculator');
      expect(button.dataProductId).toBe('ecuiTakeoffCalculatorToolbarButton');

      let tooltipText = '';
      button.tooltipText$.pipe(take(1)).subscribe((text) => {
        tooltipText = text;
      });

      expect(tooltipText).toBe('[Takeoff Calculator]');
    });
  });

  describe('onClick', () => {
    it('should toggle panel state when toolbar button is clicked', () => {
      const [button] = sharedGraphicalTakeoffConfig.customWorkflowToolbarButtons();

      expect(toggler.isTakeoffCalculatorPanelOpen()).toBe(false);

      button.onClick();
      expect(toggler.isTakeoffCalculatorPanelOpen()).toBe(true);

      button.onClick();
      expect(toggler.isTakeoffCalculatorPanelOpen()).toBe(false);
    });
  });
});
