import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HELP_TEXT_BLOCKS, HelpTextBlock } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-help',
  templateUrl: './help.component.html',
  styleUrl: './help.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HelpComponent {
  helpTextBlocks: HelpTextBlock[] = HELP_TEXT_BLOCKS;
}
