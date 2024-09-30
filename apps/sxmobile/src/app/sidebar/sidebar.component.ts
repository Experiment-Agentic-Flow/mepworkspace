import {
  Component,
  ElementRef,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild
} from '@angular/core';
import { AccordionNode, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { DOCUMENT } from "@angular/common";
import { Subject } from "rxjs";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit, OnDestroy {
  @ViewChild('sidebar') sidebar: ElementRef;
  nodes: AccordionNode[] = [];
  @Input() projects: ProcurementProject[];
  private documentClickListener: () => void;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private navigationFacade: NavigationFacade,
    private renderer: Renderer2,
    public projectsFacade: SxmobileProjectsFacade,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.documentClickListener = this.renderer.listen('document', 'click', (event: MouseEvent) => {
      this.onClickOutside(event);
    });
  }

  ngOnInit() {
    this.projectsFacade.getSidebarTreeData$
      // .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        if (data?.length && data.length !== this.nodes.length) {
          this.nodes = data;
        }
      });
  }

  onClickOutside(event: MouseEvent) {
    const hamburgerElement = this.document.querySelector('#topNavigationHamburger');
    if (!this.sidebar.nativeElement?.contains(event.target) && !hamburgerElement?.contains(event.target as any)) {
      this.hideSidebar();
    }
  }

  hideSidebar($event?) {
    this.navigationFacade.setIsSidebarExpanded(false);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
}
