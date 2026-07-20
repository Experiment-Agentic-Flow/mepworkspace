import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Properties } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ProjectDistributorsGridColumnDefinition } from './configuration/project-distributors-grid-column-definition';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { RelationshipResponse, SummaryView } from '@hcworkspace/shared/content/distributor/management/model';

interface DialogType {
  alert: Function;
  custom: Function;
}
@Component({
  selector: 'mep-sxui-project-distributors-grid',
  templateUrl: './project-distributors-grid.component.html',
  styleUrls: ['./project-distributors-grid.component.scss'],
  providers: [ProjectDistributorsGridConfig, ProjectDistributorsGridColumnDefinition],
  standalone: false,
})
export class ProjectDistributorsGridComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  dialogType: DialogType = { alert, custom };

  gridOptions: MEPGridOptions;
  toolbarItemDisabled$ = new BehaviorSubject(true);
  selectedDistributor: SummaryView;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupDatasource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
  }

  deleteRelationship(relationship: RelationshipResponse) {
    if (this.selectedDistributor) {
      const result = this.showDeleteConfirmationDialog();
      if (result) {
        result.show().then((dialogResult: any) => {
          if (dialogResult) {
            this.stateService.deleteRelationship(relationship.id);
            this.mepGrid.dxGrid.instance.deselectAll();
            this.toolbarItemDisabled$.next(true);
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

  onRelationshipSelected(relationships: RelationshipResponse[]) {
    if (relationships?.length > 0) {
      this.selectedDistributor = relationships[0].distributor;
      this.toolbarItemDisabled$.next(false);
    }
  }

  setupDatasource(): void {
    this.stateService.relationships$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((relationships) => !!relationships)
      )
      .subscribe((relationships) => {
        this.gridOptions.dataSource = relationships.items;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
