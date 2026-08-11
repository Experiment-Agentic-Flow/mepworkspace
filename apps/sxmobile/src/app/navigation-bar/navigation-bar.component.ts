import { Component, ChangeDetectionStrategy } from '@angular/core';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { Router } from '@angular/router';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';

@Component({
  selector: 'mep-navigation-bar',
  templateUrl: './navigation-bar.component.html',
  styleUrl: './navigation-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NavigationBarComponent {
  selectedProjectId: string;
  itemCount: number;
  private readonly unsubscribe$ = new Subject<void>();

  get isQuickListRoute(): boolean {
    return this.router.url === `/quick-list/${this.selectedProjectId}`;
  }

  get isRequisitionsRoute(): boolean {
    return this.router.url.includes('requisitions');
  }

  get isProjectDetailsRoute(): boolean {
    return this.router.url === `/projects/${this.selectedProjectId}`;
  }

  constructor(
    private readonly router: Router,
    private readonly quickListFacade: SxmobileQuickListFacade,
    private readonly projectsFacade: SxmobileProjectsFacade
  ) {}

  ngOnInit() {
    this.subscribeOnQuickListItemCount();
  }

  private subscribeOnQuickListItemCount() {
    combineLatest([this.projectsFacade.selectedProject$, this.quickListFacade.getQuickLists$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedProject, quickLists]) => {
        this.selectedProjectId = selectedProject?.id;
        if (quickLists && this.selectedProjectId) {
          this.itemCount = quickLists[this.selectedProjectId]?.items?.length || 0;
        }
      });
  }

  projectIconClick() {
    this.router.navigate([`/projects/${this.selectedProjectId}`]);
  }

  quickListIconClick() {
    this.quickListFacade.setActiveQuickList(this.selectedProjectId);
    this.router.navigate([`/quick-list/${this.selectedProjectId}`]);
  }

  requisitionsIconClick() {
    this.router.navigate(['/requisitions']);
  }
}
