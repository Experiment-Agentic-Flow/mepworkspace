import { Component, EventEmitter, Input, Output } from '@angular/core';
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
  @Output() toggledNode = new EventEmitter<AccordionNode>();

  constructor(private router: Router, public projectsFacade: SxmobileProjectsFacade, private navigationFacade: NavigationFacade,) {
  }



  toggle(node: AccordionNode) {
    this.handleNodesState(this.nodes, node);
    if (node.expanded && node.route) {
      // this.toggledNode.emit(node);
      console.log(node);
      this.router.navigate([node.route]);
      this.navigationFacade.setIsSidebarExpanded(false);
    }

  }

  private handleNodesState(nodes, toggledNode?) {
    nodes.forEach(node => {
      if (toggledNode?.id === node.id) {
        node.activeRoute = true;
        node.expanded = !node.expanded;
        if (node.borderLeftApplicable) {
          node.borderLeft = true;
        }
      } else {
        node.activeRoute = false;
        node.expanded = false;
        if (node.borderLeftApplicable) {
          node.borderLeft = false;
        }
      }
      if (node.children?.length) {
        this.handleNodesState(node.children);
      }
    })
  }
}
