import { Component, inject, Input, OnDestroy, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { View, ViewGroup, VIEW_GROUP_HEADERS } from '@hcworkspace/shared/estimating/grid-views/model';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-view-selector',
  templateUrl: './view-selector.component.html',
  styleUrls: ['./view-selector.component.scss'],
  standalone: true,
  imports: [AsyncPipe, NgSelectModule, FormsModule, DxTooltipModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ViewSelectorComponent implements OnInit, OnDestroy {
  @Input() gridId?: string;
  viewGroups: ViewGroup[] = [];
  selectedView: View | undefined = undefined;
  isGridEdited!: Signal<boolean>;
  private unsubscribe$ = new Subject<void>();
  @Input() disabled = false;

  private readonly gridViewsFacade = inject(GridViewsFacade);

  ngOnInit(): void {
    this.gridViewsFacade
      .views$(this.gridId)
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((views) => views.length > 0)
      )
      .subscribe((views) => {
        this.viewGroups = [
          {
            headerName: VIEW_GROUP_HEADERS.systemViews,
            childItems: views.filter((view) => view.isDefaultView),
            expanded: true,
          },
          {
            headerName: VIEW_GROUP_HEADERS.myViews,
            childItems: views.filter((view) => !view.isDefaultView).sort((a, b) => a.name.localeCompare(b.name)),
            expanded: true,
          },
        ];
      });

    this.gridViewsFacade
      .selectedView$(this.gridId)
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.selectedView = selectedView;
      });

    this.isGridEdited = this.gridViewsFacade.isGridEdited;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  viewSelectionChange(event: View) {
    this.gridViewsFacade.setSelectedView(event, this.gridId);
    this.gridViewsFacade.setGridEdited(false);
  }

  toggleViewGroup(group: ViewGroup) {
    group.expanded = !group.expanded;
  }
}
