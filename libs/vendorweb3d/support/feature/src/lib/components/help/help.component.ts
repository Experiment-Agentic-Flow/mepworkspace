import { Component } from '@angular/core';
import { HELP_RESOURCES, HELP_TEXT_BLOCKS, HelpResource, HelpTextBlock } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-help',
  templateUrl: './help.component.html',
  styleUrl: './help.component.scss',
})
export class HelpComponent {
  helpTextBlocks: HelpTextBlock[] = HELP_TEXT_BLOCKS;
  helpResources: HelpResource[] = HELP_RESOURCES;
}
