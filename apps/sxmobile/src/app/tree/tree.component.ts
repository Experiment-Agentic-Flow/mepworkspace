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
    node.expanded = !node.expanded;
    if (node.expanded) {
      this.router.navigate([node.route]);
    }
  }
}
