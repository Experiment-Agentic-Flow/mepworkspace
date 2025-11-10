import { inject, signal } from '@angular/core';
import { SharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { of } from 'rxjs';
import { EcuiGraphicalTakeoffAdditionalWorkflowToggler } from './ecui-graphical-takeoff-additional-workflow-toggler';


export function provideEcuiSharedGraphicalTakeoffConfig() : SharedGraphicalTakeoffConfig {
  const toggler = inject(EcuiGraphicalTakeoffAdditionalWorkflowToggler);

  console.log('Providing ECUI Shared Graphical Takeoff Config');
  return {
      feature_areaTool: signal(true),
      feature_multiPage: signal(true),
      additionalWorkflowToolbarButtons: signal([
        {
          onClick: () => {
            console.log('ECUI Takeoff Calculator Toolbar Button Clicked');
            toggler.toggleTakeoffCalculatorPanel();      
          },
          //isActive$: this.isEcuiTakeoffCalculatorPanelOpen$,
          isDisabled$: of(false),
          tooltipText$: of('[Takeoff Calculator]'), // TODOSS
          icon$: of({ svgSrc: '/assets/estimation/images/takeoff-calculator.svg'}), // TODOSS
          dataTestId: 'ecuiTakeoffCalculator',
          dataProductId: 'ecuiTakeoffCalculatorToolbarButton',
          id: 'ecuiTakeoffCalculator'
        }
      ]),
    } 
}


