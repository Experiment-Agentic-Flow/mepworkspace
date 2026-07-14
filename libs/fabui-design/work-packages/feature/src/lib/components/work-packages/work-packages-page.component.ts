import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { WorkPackageFilter, DueDateRange } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesComponent } from './work-packages.component';

const DASHBOARD_FILTER_MAP: Record<string, WorkPackageFilter> = {
  notReleased: { statuses: ['Ready for Fab'], isReleasedToShop: false },
  dueThisWeek: { dueDateRange: 'this-week' as DueDateRange },
  onHold: { isOnHold: true },
  overdue: { dueDateRange: 'overdue' as DueDateRange },
};

@Component({
  selector: 'fabui-work-packages-page',
  standalone: true,
  imports: [CommonModule, WorkPackagesComponent],
  templateUrl: './work-packages-page.component.html',
  styleUrls: ['./work-packages-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesPageComponent implements OnInit {
  private route = inject(ActivatedRoute);

  initialFilter = signal<WorkPackageFilter | undefined>(undefined);

  ngOnInit(): void {
    const filterKey = this.route.snapshot.queryParamMap.get('filter');
    if (filterKey && DASHBOARD_FILTER_MAP[filterKey]) {
      this.initialFilter.set(DASHBOARD_FILTER_MAP[filterKey]);
    }
  }
}
