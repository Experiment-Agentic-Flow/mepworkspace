import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import {
  defaultLinkToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';

@Component({
  selector: 'mep-estimation-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit, OnDestroy {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;

  unsubscribe = new Subject<void>();
  toolbarItems = [];
  hideEstimatesWithoutAProjectLink$ = new BehaviorSubject(false);
  isDataLoaded = true;
  isCreateEstimatePopUpVisible: boolean;
  estimateViewModel: HcuiEstimateViewModel;
  user: string;
  userId: string;
  featureDuplicateEstimate: boolean;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.setHcuiToolbarItems();
  }

  ngOnInit(): void {
    this.stateService.hasEstimatesWithoutAProject$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((hasEstimatesWithoutAProject) => {
        this.hideEstimatesWithoutAProjectLink$.next(!hasEstimatesWithoutAProject);
      });

    combineLatest([this.projectsFacade.projectStatus$, this.projectsFacade.selectedProjectId$])
      .pipe(
        filter(([status, _]) => status === ProjectStatus.DeleteProjectSuccess),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([_, projectId]) => {
        if (projectId) {
          this.isDataLoaded = false;
        }
      });

    this.stateService.estimatesForProjectStatus$
      .pipe(
        filter(
          (status) =>
            status &&
            (status === DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess ||
              status === DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed)
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe((_) => {
        this.isDataLoaded = true;
      });

    this.stateService.clearSelectedEstimate();
    this.user = this.route.snapshot.data['user'];

    combineLatest([this.stateService.userId$, this.stateService.featureDuplicateEstimate$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([userId, featureDuplicateEstimate]) => {
        this.userId = userId;
        this.featureDuplicateEstimate = featureDuplicateEstimate;
        if (featureDuplicateEstimate) {
          this.stateService.duplicateEstimateHubConnection(userId);
        }
      });
  }

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/${e.data.id}/estimates`);
  };

  setHcuiToolbarItems() {
    this.toolbarItems = [
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'createEstimateFromProjectsPage',
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createEstimate();
        },
        dataProductAttribute: 'createEstimateFromProjectsButton',
      },
      {
        ...defaultLinkToolbarItem,
        text: this.translocoService.translate('hcuiProjects.estimatesWithoutProject'),
        id: 'estimatesWithoutProjectsLink',
        url: '/noproject/estimates',
        location: 'after',
        hideItem$: this.hideEstimatesWithoutAProjectLink$,
      },
    ];
  }

  createEstimate() {
    this.isCreateEstimatePopUpVisible = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
  }

  onClosePopup() {
    this.isCreateEstimatePopUpVisible = false;
  }

  ngOnDestroy() {
    if(this.featureDuplicateEstimate){
      this.stateService.disconnectDuplicateEstimateHub(this.userId);
    }
    this.unsubscribe.next();
  }
}
