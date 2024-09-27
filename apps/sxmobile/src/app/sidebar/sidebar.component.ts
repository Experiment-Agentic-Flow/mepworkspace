import { Component, ElementRef, Inject, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { AccordionNode } from '@hcworkspace/sxmobile/projects/model';
import {
  MOCK_ACCORDION_NODES
} from "@hcworkspace/sxmobile/projects/feature";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { DOCUMENT } from "@angular/common";

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnDestroy {
  treeData: AccordionNode[] = MOCK_ACCORDION_NODES;
  @ViewChild('sidebar') sidebar: ElementRef;
  private documentClickListener: () => void;

  constructor(private navigationFacade: NavigationFacade, private renderer: Renderer2, private el: ElementRef, @Inject(DOCUMENT) private document: Document) {
    this.documentClickListener = this.renderer.listen('document', 'click', (event: MouseEvent) => {
      this.onClickOutside(event);
    });
  }

  onClickOutside(event: MouseEvent) {
    const hamburgerElement = this.document.querySelector('#topNavigationHamburger');
    if (!this.sidebar.nativeElement?.contains(event.target) && !hamburgerElement?.contains(event.target as any)) {
      this.navigationFacade.setIsSidebarExpanded(false);
    }
  }

  ngOnDestroy() {
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
}
