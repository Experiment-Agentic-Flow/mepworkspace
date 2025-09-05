import { Component, Inject, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Material, ReplaceMaterialRequest } from '@hcworkspace/shared/hvac/standards/model';
import {
  Breadcrumb,
  SharedUserInterfaceMepNavigationBreadcrumbsModule,
} from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject, Observable, BehaviorSubject } from 'rxjs';
import { map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService, TranslocoModule, TRANSLOCO_SCOPE, ProviderScope } from '@jsverse/transloco';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import { MepTreeComponent, SharedUserInterfaceMepTreeModule } from '@hcworkspace/shared/user-interface/mep-tree';
import dxTreeView from 'devextreme/ui/tree_view';
import { cloneDeep } from 'lodash';
import { ManageDialogComponent } from '../manage-dialog/manage-dialog.component';
import { DxTemplateModule } from 'devextreme-angular/core';
import { MaterialDetailsComponent } from '../material-details/material-details.component';
import { NgIf, AsyncPipe } from '@angular/common';
import { AngularSplitModule } from 'angular-split';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-hvac-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    AngularSplitModule,
    SharedUserInterfaceMepTreeModule,
    NgIf,
    MaterialDetailsComponent,
    DxPopupModule,
    DxTemplateModule,
    ManageDialogComponent,
    AsyncPipe,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class MaterialsComponent implements OnInit, OnDestroy {
  @ViewChild('manageDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree') mepTree: MepTreeComponent;
  @ViewChild('selectMaterial', { static: true }) selectMaterial: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject<void>();
  // update this to include non-material materials as necessary
  materialsDataSource: Material[];
  dialogParameters = undefined;
  toolbarItems = [];
  selectedMaterialItem: Material = undefined;
  treeView: dxTreeView;
  isEditDisabled$ = new BehaviorSubject(true);
  breadcrumbs: Breadcrumb[] = [];
  translationScope: ProviderScope;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);
  }

  ngOnInit(): void {
    this.hvacStandardsFacade.setSelectedMaterial(undefined);

    this.hvacStandardsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacStandardsFacade.loadMaterials(shopId);
    });

    this.hvacStandardsFacade.materials$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedMaterialId$))
      .subscribe(([stateMaterials, selectedMaterialId]) => {
        let materials = cloneDeep(stateMaterials);
        if (materials) {
          this.materialsDataSource = materials.sort((a, b) => a.name.localeCompare(b.name));
          if (selectedMaterialId && this.selectedMaterialItem) {
            this.selectedMaterialItem.name = materials.find(
              (material) => material.id === this.selectedMaterialItem.id
            ).name;
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
              this.mepTree.treeView.instance.selectItem(selectedMaterialId);
            });
          }
        }
      });

    this.translocoService
      .selectTranslate('hvacStandards.navigation.landing', {}, this.translationScope)
      .pipe(take(1))
      .subscribe((payload) => {
        this.setupBreadcrumbs();
        this.setToolbarItems();
      });
  }

  setupBreadcrumbs() {
    this.breadcrumbs.push({
      id: 'landingPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.landing'),
      path: '/',
    });
    this.breadcrumbs.push({
      id: 'materialsPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.materials'),
      path: '/materials',
    });
  }

  setToolbarItems(): void {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectMaterial,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectMaterial',
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: this.isEditDisabled$,
        tooltipText: this.getEditItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          this.openManageDialog();
        },
      }),
    ] as MEPToolbarItem[];
  }

  openManageDialog(): void {
    this.dialogParameters = {
      action: 'edit',
      title: this.translocoService.translate('hvacStandards.materials.manageMaterialDialog.editMaterial'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.dialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        input: this.selectedMaterialItem.name,
        label: this.translocoService.translate('hvacStandards.materials.manageMaterialDialog.materialName'),
        maxLength: 50,
        list$: this.getMaterialsForUniqueNameCheck(),
        duplicateNameErrorMessage: this.translocoService.translate(
          'hvacStandards.materials.manageMaterialDialog.duplicateNameMessage'
        ),
      },
    };
    this.dialog.instance.show();
  }

  isSubmitButtonEnabled(data: any): boolean {
    if (!data.inputField.input) {
      return false;
    }
    return data.inputField.input.trim().length > 0;
  }

  dialogCallback(data: any): void {
    this.editMaterial(data.inputField.input.trim());
    this.dialogHide();
  }

  dialogHide(): void {
    this.dialog.instance.hide();
  }

  onDialogHidden(): void {
    this.dialogParameters.inputField.input = null;
  }

  getMaterialsForUniqueNameCheck(): Observable<Material[]> {
    return this.hvacStandardsFacade.materials$.pipe(
      map((materials) => materials.filter((material) => material.id !== this.selectedMaterialItem.id))
    );
  }

  editMaterial(materialName: string): void {
    const materialReplaceRequest: ReplaceMaterialRequest = { name: materialName };
    this.hvacStandardsFacade.editMaterial(this.selectedMaterialItem.id, materialReplaceRequest);
  }

  getEditItemTooltip(): string {
    return this.translocoService.translate('hvacStandards.materials.editMaterialTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      if (this.selectedMaterialItem?.id === event.itemData.id) {
        // Same item selected, nothing to do
        return;
      }
      this.selectedMaterialItem = event.itemData;
      this.hvacStandardsFacade.setSelectedMaterial(this.selectedMaterialItem.id);
      this.isEditDisabled$.next(false);
    });
  }

  ngOnDestroy(): void {
    this.hvacStandardsFacade.setSelectedMaterial(undefined);
    this.unsubscribe$.next();
  }
}
