import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { View, ViewGroup } from '@hcworkspace/shared/estimating/grid-views/model';
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { combineLatest, Subject } from 'rxjs';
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
  selectedView: View | undefined = undefined;
  isGridEdited!: Signal<boolean>;
  private unsubscribe$ = new Subject<void>();
  @Input() disabled = false;

  constructor(
    private gridViewsFacade: GridViewsFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.gridViewsFacade.views$.pipe(filter((views) => views.length > 0)),
      this.translocoService.selectTranslate('viewSelector.systemViews', {}, featureScopeName),
      this.translocoService.selectTranslate('viewSelector.myViews', {}, featureScopeName),
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([views, systemViewsLabel, myViewsLabel]) => {
        this.viewGroups = [
          {
            headerName: systemViewsLabel,
            childItems: views.filter((view) => view.isDefaultView),
            expanded: true,
          },
          {
            headerName: myViewsLabel,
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
