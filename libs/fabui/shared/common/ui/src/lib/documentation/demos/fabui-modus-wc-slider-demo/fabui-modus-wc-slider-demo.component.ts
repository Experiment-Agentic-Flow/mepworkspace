import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcSlider } from '../../../modus-components/forms/slider/fabui-modus-wc-slider.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-slider',
    title: 'Modus Slider',
    selector: '<fabui-modus-wc-slider>',
    path: 'modus-components/forms/slider',
    description: 'CVA wrapper around modus-wc-slider with numeric values.',
    usageTemplate: `
<fabui-modus-wc-slider
	[formControl]="sliderControl"
	label="Volume"
	[min]="0"
	[max]="100"
></fabui-modus-wc-slider>
`.trim(),
    usageTs: `
readonly sliderControl = new FormControl<number>(35, { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-slider-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcSlider],
  templateUrl: './fabui-modus-wc-slider-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-slider-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcSliderDemoComponent {
  readonly sliderControl = new FormControl<number>(35, { nonNullable: true });
}
