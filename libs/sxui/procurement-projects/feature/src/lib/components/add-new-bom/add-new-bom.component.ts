import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { AddNewBomModel, BomLineInterface, SourceEnum } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';

@Component({
  selector: 'add-new-bom',
  templateUrl: './add-new-bom.component.html',
  styleUrls: ['./add-new-bom.component.scss'],
  standalone: false,
})
export class AddNewBomComponent implements OnInit {
  readonly translationBaseSelector = 'procurementProjects';

  showSpinner = false;
  addBomForm: FormGroup;
  projects: Project[] = [];

  @Output() createEvent: EventEmitter<string> = new EventEmitter();
  @Output() cancelEvent: EventEmitter<boolean> = new EventEmitter();

  get bomNameControl() {
    return this.addBomForm?.get('bomName');
  }

  get assignToProjectControl() {
    return this.addBomForm?.get('assignToProject');
  }

  get bomDescriptionControl() {
    return this.addBomForm?.get('bomDescription');
  }

  constructor(
    public projectsFacade: SxuiProjectsFacade,
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.pipe(take(1)).subscribe((projects) => {
      this.projects = projects;
    });
    this.setupForm();
  }

  setupForm() {
    this.addBomForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      assignToProject: [null, Validators.required],
      bomDescription: [null],
    });
  }

  onCreateClick() {
    this.showSpinner = true;

    let bomLines: BomLineInterface[] = [];
    let newBomRequest: AddNewBomModel = {
      name: this.bomNameControl.value,
      description: this.bomDescriptionControl.value,
      applicationName: 'SupplierXchange',
      projectId: this.projects.find((project) => project.name === this.assignToProjectControl.value.name).id,
    };
    let bomId: string;
    const bomName = this.bomNameControl.value;

    this.projectsFacade.addNewBom(newBomRequest);

    this.projectsFacade.isAddNewBomFailure$.pipe(take(1)).subscribe((_) => {
      this.showSpinner = false;
      this.toastService.error(
        this.translocoService.translateObject(`${this.translationBaseSelector}.createBomFailure`, { bomName }),
        null,
        4000
      );
    });

    this.projectsFacade.isAddNewBomSuccess$.pipe(take(1)).subscribe((result) => {
      bomId = result.bomId;

      this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines: any) => {
        selectedBomLines.forEach((selectedBomLine: any) => {
          const bomLine: BomLineInterface = {
            Description: selectedBomLine.description,
            Catalog: selectedBomLine.catalog,
            ManufacturerName: selectedBomLine.manufacturerName,
            PriceQuantity: selectedBomLine.priceQuantity,
            ProductType: selectedBomLine.productType,
            Size: selectedBomLine.size,
            CrossReferences: [
              {
                source: SourceEnum.CatalogNumber,
                identifier: selectedBomLine.catalogNumber,
              },
              {
                source: selectedBomLine.catalog,
                identifier: selectedBomLine.componentId,
              },
            ],
          };

          bomLines.push(bomLine);
        });

        this.projectsFacade.addNewBomLines(bomId, bomLines);
      });

      this.projectsFacade.isAddNewBomLinesFailure$.pipe(take(1)).subscribe((_) => {
        if (bomId) {
          this.showSpinner = false;
          this.projectsFacade.deleteBom(bomId);

          this.toastService.error(
            this.translocoService.translateObject(`${this.translationBaseSelector}.createBomFailure`, { bomName }),
            null,
            4000
          );
        }
      });

      this.projectsFacade.isAddNewBomLinesSuccess$.pipe(take(1)).subscribe((_) => {
        this.showSpinner = false;
        this.ordersFacade.addNewBreadcrumb({
          id: 'newBom',
          name: this.bomNameControl.value,
          path: `bom/${bomId}`,
        });
        this.toastService.success(
          this.translocoService.translateObject(`${this.translationBaseSelector}.createBomSuccess`, { bomName }),
          null,
          4000
        );
        this.createEvent.emit(bomId);
        bomId = undefined;
      });
    });
  }

  onCancelClick() {
    this.cancelEvent.emit();
  }
}
