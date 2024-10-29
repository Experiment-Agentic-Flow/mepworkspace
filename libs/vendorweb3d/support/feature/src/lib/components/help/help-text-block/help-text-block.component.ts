import { Component, Input } from '@angular/core';
import { HelpTextBlock } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-help-text-block',
  templateUrl: './help-text-block.component.html',
  styleUrl: './help-text-block.component.scss',
})
export class HelpTextBlockComponent {
  @Input() helpTextBlock: HelpTextBlock;
}
