import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-bom',
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  selectedBom$ = new BehaviorSubject<BomModel>(undefined);

  constructor(private translocoService: TranslocoService, private projectsFacade: SxuiProjectsFacade) {}

  ngOnInit(): void {
    this.breadCrumbs$ = combineLatest([this.projectsFacade.selectedProject$, this.selectedBom$]).pipe(
      map(([project, bom]) => {
        const crumbs = this.getDefaultBreadCrumbs(project);
        if(bom) {
          crumbs.push({ name: bom.name, path: undefined });
        }
        return crumbs;
      }),
      takeUntil(this.unsubscribe$));
  }

  private getDefaultBreadCrumbs(project) {
    return [
      {
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        name: project.name,
        path: '/projects/' + project.id,
      },
      {
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: '/bomlist',
      },
    ];
  }

  bomDoubleClicked(bom: BomModel) {
    this.selectedBom$.next(bom);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onBreadCrumbSelected(e)
  {
    console.log();
    if(e === 2)
    {
      this.selectedBom$.next(undefined);
    }
  }
}
