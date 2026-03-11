import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  AddNewBomModel,
  BomLineInterface,
  BomModel,
  CrossReference,
  SourceEnum,
} from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, filter, take, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-combine-boms-dialog',
  templateUrl: './combine-boms-dialog.html',
  styleUrls: ['./combine-boms-dialog.scss'],
  standalone: false,
})
export class CombineBomsDialogComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Output() closeEvent: EventEmitter<boolean> = new EventEmitter();
  @Output() combineCompletedEvent: EventEmitter<string> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
  showSpinner = false;
  combineBomsForm: FormGroup;
  loadFailed: boolean;
  sources = ['catalog', 'catalognumber', 'componentid', 'luckins', 'upccode'];

  get bomNameControl() {
    return this.combineBomsForm?.get('bomName');
  }

  get bomDescriptionControl() {
    return this.combineBomsForm?.get('bomDescription');
  }

  constructor(
    private formBuilder: FormBuilder,
    private projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupForm();
  }

  setupForm() {
    this.combineBomsForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      bomDescription: [null],
    });
  }

  onCombineEvent() {
    let selectedProject: Project;

    this.showSpinner = true;
    this.projectsFacade.selectedProject$.pipe(take(1)).subscribe((response) => {
      selectedProject = response;
    });

    this.projectsFacade.selectedBoms$.pipe(take(1)).subscribe(async (selectedBoms) => {
      await this.loadBomLinesForSelectedBoms(selectedBoms).then((bomLines) => {
        if (!this.loadFailed) {
          let bomId: string;
          let newBomRequest: AddNewBomModel = {
            name: this.bomNameControl.value,
            description: this.bomDescriptionControl.value,
            applicationName: 'SupplierXchange',
            projectId: selectedProject.id,
          };

          this.projectsFacade.addNewBom(newBomRequest);

          this.projectsFacade.isAddNewBomFailure$.pipe(take(1)).subscribe((_) => {
            this.showSpinner = false;
            this.toastService.error(
              this.translocoService.translateObject('procurementProjects.combineBomsFailure'),
              null,
              4000
            );
          });

          this.projectsFacade.isAddNewBomSuccess$.pipe(take(1)).subscribe((result) => {
            bomId = result.bomId;

            for (let index = 0; index <= bomLines.length; index = index + 100) {
              const batch = bomLines.slice(index, index + 100);
              this.projectsFacade.addNewBomLines(bomId, batch);
            }

            this.projectsFacade.isAddNewBomLinesFailure$.pipe(take(1)).subscribe((_) => {
              this.showSpinner = false;
              this.projectsFacade.deleteBom(bomId);

              this.toastService.error(
                this.translocoService.translateObject('procurementProjects.combineBomsFailure'),
                null,
                4000
              );
            });

            this.projectsFacade.isAddNewBomLinesSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
              bomLines = bomLines.slice(100);

              if (bomLines.length === 0) {
                this.showSpinner = false;
                this.toastService.success(
                  this.translocoService.translateObject('procurementProjects.combineBomsSuccess'),
                  null,
                  4000
                );
                this.closePopUp();

                this.combineCompletedEvent.emit(bomId);
              }
            });
          });
        }
      });
    });
  }

  closePopUp() {
    this.closeEvent.emit();
    this.clearForm();
    this.projectsFacade.selectedBoms([]);
  }

  clearForm() {
    this.combineBomsForm?.reset();
  }

  private async loadBomLinesForSelectedBoms(selectedBoms: BomModel[]): Promise<BomLineInterface[]> {
    let allBomLines: BomLineInterface[] = [];

    for (const selectedBom of selectedBoms) {
      const bomLines = await this.loadAllBomLines(selectedBom.id);
      allBomLines = allBomLines.concat(bomLines);
    }

    return allBomLines;
  }

  private async loadAllBomLines(bomId: string): Promise<BomLineInterface[]> {
    let bomLines: BomLineInterface[] = [];

    const response = await this.loadBomLinesByBomId(bomId);
    bomLines = [...response.bomLines];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadBomLinesByBomId(bomId, index);
      bomLines = bomLines.concat(nextPageResponse.bomLines);
    }

    return bomLines;
  }

  private async loadBomLinesByBomId(
    bomId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ bomLines: BomLineInterface[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBomLines(bomId, pageNumber, pageSize);

      this.projectsFacade.isLoadBomLinesFailure$.pipe(take(1)).subscribe((_) => {
        this.showSpinner = false;
        this.loadFailed = true;
        this.toastService.error(
          this.translocoService.translateObject('procurementProjects.combineBomsFailure'),
          null,
          4000
        );
        resolve({ bomLines: [], totalPages: 0 });
      });

      this.projectsFacade.bomLines$
        .pipe(
          takeUntil(this.unsubscribe$),
          filter((response) => !!response)
        )
        .subscribe((response) => {
          let bomLines: BomLineInterface[] = [];

          response.items.forEach((item: any) => {
            const bomLine: BomLineInterface = {
              Description: item.product.description,
              Catalog: item.catalog,
              ManufacturerName: item.product.manufacturerName,
              PriceQuantity: item.pricing.uomQuantity,
              ProductType: item.product.type,
              Size: item.size,
              CrossReferences: this.getCrossReferences(item.references, item.catalog),
            };

            bomLines.push(bomLine);
          });

          resolve({ bomLines: bomLines, totalPages: response.totalPages });
        });
    });
  }

  private getCrossReferences(crossReferences: CrossReference[], source: SourceEnum) {
    return crossReferences
      .map((crossReference) =>
        crossReference.source.toLocaleLowerCase() === SourceEnum.ComponentId.toLocaleLowerCase() &&
        this.sources.includes(source.toLocaleLowerCase())
          ? { ...crossReference, source }
          : crossReference
      )
      .filter(
        (crossReference) =>
          crossReference.identifier !== '' &&
          crossReference.source.toLocaleLowerCase() !== SourceEnum.ComponentId.toLocaleLowerCase()
      );
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.closeEvent.emit(false);
  }
}
