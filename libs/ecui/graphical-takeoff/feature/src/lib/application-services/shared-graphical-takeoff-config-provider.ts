import { inject, Provider, signal } from '@angular/core';
import { of } from 'rxjs';
import { GraphicalTakeoffCalculatorToggler } from './graphical-takeoff-calculator-toggler';
import { toObservable } from '@angular/core/rxjs-interop';
import { provideSharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';

export function provideEcuiSharedGraphicalTakeoffConfig(): Provider {
  return provideSharedGraphicalTakeoffConfig(() => {
    const toggler = inject(GraphicalTakeoffCalculatorToggler);
    const translationService = inject(TranslocoService);

    return {
      feature_areaTool: signal(true),
      feature_multiPage: signal(true),
      feature_showAutoOpenAnnotationDetails: signal(false),
      customWorkflowToolbarButtons: signal([
        {
          onClick: () => {
            toggler.toggleTakeoffCalculatorPanel();
          },
          isActive$: toObservable(toggler.isTakeoffCalculatorPanelOpen),
          isDisabled$: of(false),
          tooltipText$: translationService.selectTranslate('canvasSidePanel.itemCalculator'),
          icon$: of({ svgSrc: '../assets/images/takeoff-calculator-side-button.svg' }),
          dataTestId: GraphicalTakeoffCalculatorToggler.ecuiTakeoffCalculatorButtonId,
          dataProductId: 'ecuiTakeoffCalculatorToolbarButton',
          id: GraphicalTakeoffCalculatorToggler.ecuiTakeoffCalculatorButtonId,
        },
      ]),
    };
  });
}
