import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private navigationFacade: NavigationFacade
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.navigationFacade.menuType$,
      this.estimatesFacade.selectedEstimate$,
      this.projectsFacade.selectedProject$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([menuType, selectedEstimate, selectedProject]) => {
        if (menuType === HcuiMenuType.Projects && selectedProject) {
          this.navigationFacade.setTitle(selectedProject.name);
        } else if (selectedEstimate && menuType === HcuiMenuType.Estimates) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
