import { Component } from '@angular/core';
import { AccordionNode } from '@hcworkspace/sxmobile/projects/model';
import {
  MOCK_ACCORDION_NODES
} from "@hcworkspace/sxmobile/projects/feature";

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  treeData: AccordionNode[] = MOCK_ACCORDION_NODES;
}
