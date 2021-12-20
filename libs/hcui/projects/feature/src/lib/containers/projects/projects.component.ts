import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/projects/model';
import {
  defaultLinkToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimation-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit, OnDestroy {
  unsubscribe = new Subject();
  toolbarItems = [];
  hideEstimatesWithoutAProjectLink$ = new BehaviorSubject(false);
  isDataLoaded = true;
  isCreateEstimatePopUpVisible: boolean;
  estimateViewModel: HcuiEstimateViewModel;
  user: string;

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
        filter(([status, projectId]) => status === ProjectStatus.DeleteProjectSuccess),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([status, projectId]) => {
        //delete all estimates associated with the project
        if (projectId) {
          this.isDataLoaded = false;
          this.stateService.deleteAllEstimatesForProject(projectId);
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
  }

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/estimates/${e.data.id}`);
  };

  setHcuiToolbarItems() {
    this.toolbarItems = [
      {
        ...defaultLinkToolbarItem,
        text: this.translocoService.translate('projects.estimatesWithoutProject'),
        id: 'estimatesWithoutProjectsLink',
        url: '/estimates/noproject',
        location: 'after',
        hideItem$: this.hideEstimatesWithoutAProjectLink$,
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'createEstimate',
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createEstimate();
        },
      },

      ///////////////////////DO NOT DELETE /////////////////////////////////////////////////////////////
      //This will be reimplemented when creating an estimate from the project page is reintroduced
      // {
      //   ...defaultDropDownButtonItem,
      //   text: this.getCreateText(),
      //   id: "createDropDownButton",
      //   items: [
      //     {
      //       id: "projectMenuItem",
      //       text: this.getProjectText(),
      //       itemClicked: (e) => {
      //         this.isNewProject = true;
      //         this.isManageProjectPopUpVisible = true;
      //       }
      //     },
      //     {
      //       id: "estimateMenuItem",
      //       text: this.getEstimateText(),
      //       itemClicked: (e) => {
      //        //e = {id: "estimate", text: "estimate"}
      //        throw new Error('Method not implemented.');
      //       }
      //     }

      //   ]
      // }
    ];
  }

  ///////////////////////DO NOT DELETE /////////////////////////////////////////////////////////////
  //This will be reimplemented when creating an estimate from the project page is reintroduced
  // getProjectText(): string {
  //   return this.translocoService.translate('projects.project');
  // }

  // getEstimateText(): string {
  //   return this.translocoService.translate('projects.estimate');
  // }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  createEstimate() {
    this.isCreateEstimatePopUpVisible = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
  }

  onClosePopup() {
    this.isCreateEstimatePopUpVisible = false;
  }

  
}
