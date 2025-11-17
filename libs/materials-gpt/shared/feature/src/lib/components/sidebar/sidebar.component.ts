import { Component, OnDestroy, OnInit } from '@angular/core';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: false,
})
export class SidebarComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  isMini = false;

  constructor(private sidebarFacade: SidebarFacade) {}

  ngOnInit() {
    this.subscribeToToggleSidebar();
  }

  toggleSidebar() {
    this.isMini = !this.isMini;
    this.sidebarFacade.toggleSidebar(this.isMini);
  }

  private subscribeToToggleSidebar(): void {
    this.sidebarFacade.toggleSidebar$.pipe(takeUntil(this.unsubscribe$)).subscribe((toggleSidebar) => {
      this.isMini = toggleSidebar;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
