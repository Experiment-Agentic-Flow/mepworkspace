import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Properties } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ProjectDistributorsGridColumnDefinition } from './configuration/project-distributors-grid-column-definition';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';

interface DialogType {
  alert: Function;
  custom: Function;
}
@Component({
  selector: 'mep-shared-projects-desktop-ui-project-distributors-grid',
  templateUrl: './project-distributors-grid.component.html',
  styleUrls: ['./project-distributors-grid.component.scss'],
  providers: [ProjectDistributorsGridConfig, ProjectDistributorsGridColumnDefinition],
})
export class ProjectDistributorsGridComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  dialogType: DialogType = { alert, custom };

  gridOptions: MEPGridOptions;
  deleteTooltipText$ = new BehaviorSubject(
    this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.deleteDisabledTooltip')
  );
  toolbarItemDisabled$ = new BehaviorSubject(true);
  selectedDistributor: MyDistributor;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private stateService: StateService,
    private sharedProjectsDesktopUiProjectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.stateService.myDistributors$.pipe(takeUntil(this.unsubscribe$)).subscribe((distributors) => {
      this.sharedProjectsDesktopUiProjectsFacade.loadProjectDistributors(distributors);
    });

    this.setupGridOptions();
    this.setupDatasource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteDistributor(this.selectedDistributor);
        },
        tooltipText$: this.deleteTooltipText$,
      },
    ];
  }

  deleteDistributor(distributor: MyDistributor) {
    if (this.selectedDistributor) {
      const result = this.showDeleteConfirmationDialog();
      if (result) {
        result.show().then((dialogResult: any) => {
          if (dialogResult) {
            this.sharedProjectsDesktopUiProjectsFacade.deleteProjectDistributor(distributor.relationshipId);
            this.mepGrid.dxGrid.instance.deselectAll();
            this.toolbarItemDisabled$.next(true);
            this.deleteTooltipText$.next(
              this.translocoService.translate(
                'procurementProjects.projectDetails.distributorsGrid.deleteDisabledTooltip'
              )
            );
          }
        });
      }
    }
  }

  showDeleteConfirmationDialog() {
    let title, message, confirmButtonLabel, cancelButtonLabel;
    const translationRootKey = 'procurementProjects.projectDetails.distributorsGrid';
    title = this.translocoService.translate(`${translationRootKey}.deleteDialogTitleText`);
    message = this.translocoService.translate(`${translationRootKey}.deleteDialogMessageText`);
    cancelButtonLabel = this.translocoService.translate(`${translationRootKey}.deleteCancelButton`);
    confirmButtonLabel = this.translocoService.translate(`${translationRootKey}.deleteYesButton`);

    return this.dialogType.custom({
      title,
      messageHtml: message,
      buttons: [
        <Properties>{
          text: cancelButtonLabel,
          wrapperAttr: { class: 'modal-cancel-button' },
          onClick: (e) => false,
        },
        <Properties>{
          text: confirmButtonLabel,
          wrapperAttr: { class: 'modal-blue-button' },
          onClick: (e) => true,
        },
      ],
      showTitle: true,
    });
  }

  onDistributorSelected(distributor: MyDistributor[]) {
    if (distributor?.length > 0) {
      this.selectedDistributor = distributor[0];
      this.toolbarItemDisabled$.next(false);
      this.deleteTooltipText$.next(
        this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.deleteEnabledTooltip')
      );
    }
  }

  setupDatasource(): void {
    this.sharedProjectsDesktopUiProjectsFacade.myDistributors$.pipe(takeUntil(this.unsubscribe$)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
