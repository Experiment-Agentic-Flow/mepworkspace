import { Component, DestroyRef, OnInit } from '@angular/core';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { UserSettingsComponent } from '../user-settings/user-settings.component';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [UserSettingsComponent, CommonModule, RouterModule],
})
export class SidebarComponent implements OnInit {
  isMini = false;

  constructor(
    private sidebarFacade: SidebarFacade,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.subscribeToToggleSidebar();
  }

  toggleSidebar() {
    this.isMini = !this.isMini;
    this.sidebarFacade.toggleSidebar(this.isMini);
  }

  private subscribeToToggleSidebar(): void {
    this.sidebarFacade.toggleSidebar$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((toggleSidebar) => {
      this.isMini = toggleSidebar;
    });
  }
}
