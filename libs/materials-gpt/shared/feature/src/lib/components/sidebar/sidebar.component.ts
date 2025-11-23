import { Component, OnDestroy, OnInit } from '@angular/core';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { Subject, takeUntil } from 'rxjs';
import { UserSettingsComponent } from '../user-settings/user-settings.component';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [UserSettingsComponent, CommonModule, RouterModule],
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
