import { Component, Input } from '@angular/core';
import { AccordionNode } from '@hcworkspace/sxmobile/projects/model';
import { Router } from "@angular/router";

@Component({
  selector: 'mep-tree',
  templateUrl: './tree.component.html',
  styleUrls: ['./tree.component.scss']
})
export class TreeComponent {
  @Input() nodes: AccordionNode[] = [];

  constructor(private router: Router) {
  }

  toggle(node: AccordionNode) {
    this.handleNodesState(this.nodes, node);
    if (node.expanded && node.route) {
      this.router.navigate([node.route]);
    }
  }

  private handleNodesState(nodes, toggledNode?) {
    nodes.forEach(node => {
      if (toggledNode?.title === node.title) {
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
