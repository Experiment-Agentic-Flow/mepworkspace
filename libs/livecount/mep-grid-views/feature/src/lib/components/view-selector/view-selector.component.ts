import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View, ViewGroup } from '@hcworkspace/livecount/mep-grid-views/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-view-selector',
  templateUrl: './view-selector.component.html',
  styleUrls: ['./view-selector.component.scss'],
})
export class ViewSelectorComponent implements OnInit, OnDestroy {
  viewGroups: ViewGroup[] = [];
  selectedView: View;
  isGridEdited$: Observable<boolean>;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private mepGridViewsFacade: MepGridViewsFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
  ) {}

  ngOnInit(): void {
    this.mepGridViewsFacade.views$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((views) => views.length > 0)
      )
      .subscribe((views) => {
        this.viewGroups = [
          {
            headerName: this.translocoService.translate('mepGridViewsFeature.viewSelector.systemViews'),
            childItems: views.filter((view) => view.isDefaultView),
            expanded: true,
          },
          {
            headerName: this.translocoService.translate('mepGridViewsFeature.viewSelector.myViews'),
            childItems: views.filter((view) => !view.isDefaultView).sort((a, b) => a.name.localeCompare(b.name)),
            expanded: true,
          },
        ];
      });

    this.mepGridViewsFacade.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.selectedView = selectedView;
      });

    this.isGridEdited$ = this.stateService.isGridEdited$;

    this.mepGridViewsFacade.saveMepGridViewSuccessEvent$.pipe(takeUntil(this.unsubscribe$)).subscribe((createdView) => {
      const message = this.translocoService.translate('quantityTakeoffFeature.views.viewSavedSuccessfully', {
        viewName: createdView.name,
      });
      this.toastService.success(message);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  viewSelectionChange(event: View) {
    this.mepGridViewsFacade.setSelectedView(event);
    this.stateService.setGridEdited(false);
  }

  toggleViewGroup(group: ViewGroup) {
    group.expanded = !group.expanded;
  }
}
