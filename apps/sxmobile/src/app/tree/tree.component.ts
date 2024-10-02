import { Component, Input } from '@angular/core';
import { AccordionNode } from '@hcworkspace/sxmobile/projects/model';
import { Router } from "@angular/router";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";

@Component({
  selector: 'mep-tree',
  templateUrl: './tree.component.html',
  styleUrls: ['./tree.component.scss']
})
export class TreeComponent {
  @Input() nodes: AccordionNode[] = [];

  constructor(private router: Router, public projectsFacade: SxmobileProjectsFacade, private navigationFacade: NavigationFacade,) {
  }

  toggle(node: AccordionNode) {
    this.projectsFacade.setActiveSidebarItem(node);
    if (node.route) {
      this.router.navigate([node.route]);
    }
    if (node.closeSidebar) {
      this.navigationFacade.setIsSidebarExpanded(false);
    }
  }
}
