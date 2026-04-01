import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { View, ViewGroup } from '@hcworkspace/shared/estimating/grid-views/model';
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { Signal } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-view-selector',
  templateUrl: './view-selector.component.html',
  styleUrls: ['./view-selector.component.scss'],
  standalone: true,
  imports: [AsyncPipe, NgSelectModule, FormsModule, DxTooltipModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ViewSelectorComponent implements OnInit, OnDestroy {
  viewGroups: ViewGroup[] = [];
  selectedView: View;
  isGridEdited: Signal<boolean>;
  private unsubscribe$ = new Subject<void>();
  @Input() disabled = false;

  constructor(
    private gridViewsFacade: GridViewsFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.gridViewsFacade.views$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((views) => views.length > 0)
      )
      .subscribe((views) => {
        this.viewGroups = [
          {
            headerName: this.translocoService.translate('viewSelector.systemViews', {}, featureScopeName),
            childItems: views.filter((view) => view.isDefaultView),
            expanded: true,
          },
          {
            headerName: this.translocoService.translate('viewSelector.myViews', {}, featureScopeName),
            childItems: views.filter((view) => !view.isDefaultView).sort((a, b) => a.name.localeCompare(b.name)),
            expanded: true,
          },
        ];
      });

    this.gridViewsFacade.selectedView$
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
    this.gridViewsFacade.setSelectedView(event);
    this.gridViewsFacade.setGridEdited(false);
  }

  toggleViewGroup(group: ViewGroup) {
    group.expanded = !group.expanded;
  }
}
