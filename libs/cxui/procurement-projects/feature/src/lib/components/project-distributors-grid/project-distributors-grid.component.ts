import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { dxButtonOptions } from 'devextreme/ui/button';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, OnInit, ViewChild } from '@angular/core';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { ProjectDistributorsGridColumnDefinition } from './configuration/project-distributors-grid-column-definition';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-cxui-project-distributors-grid',
  templateUrl: './project-distributors-grid.component.html',
  styleUrls: ['./project-distributors-grid.component.scss'],
  providers: [ProjectDistributorsGridConfig, ProjectDistributorsGridColumnDefinition],
})
export class ProjectDistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  readonly unsubscribe = new Subject();
  deleteTooltipText$ = new BehaviorSubject(
    this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.deleteDisabledTooltip')
  );
  toolbarItemDisabled$ = new BehaviorSubject(true);
  selectedDistributor: MyDistributor;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.distributorManagementFacade.loadMyDistributors();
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
            this.distributorManagementFacade.distributorDeleted(distributor.relationshipId);
            this.mepGrid.dxGrid.instance.deselectAll();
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

    return custom({
      title,
      messageHtml: message,
      buttons: [
        <dxButtonOptions>{
          text: cancelButtonLabel,
          elementAttr: { class: 'modal-cancel-button' },
          onClick: (e) => false,
        },
        <dxButtonOptions>{
          text: confirmButtonLabel,
          elementAttr: { class: 'modal-blue-button' },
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
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
