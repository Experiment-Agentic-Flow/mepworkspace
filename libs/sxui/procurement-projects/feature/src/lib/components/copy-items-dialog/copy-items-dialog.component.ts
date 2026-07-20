import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, take, takeUntil } from 'rxjs';
import { AllBomsGridComponent } from '../all-boms-grid/all-boms-grid.component';
import { BomLineInterface, BomModel, SourceEnum } from '@hcworkspace/sxui/procurement-projects/model';
import { AddNewBomComponent } from '../add-new-bom/add-new-bom.component';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-copy-items-dialog',
  templateUrl: './copy-items-dialog.component.html',
  styleUrls: ['./copy-items-dialog.component.scss'],
  standalone: false,
})
export class CopyItemsDialogComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Output() closeEvent: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('allBomsGrid') allBomsGrid: AllBomsGridComponent;
  @ViewChild('addNewBom') addNewBom: AddNewBomComponent;

  private unsubscribe$ = new Subject<void>();
  readonly translationBaseSelector = 'procurementProjects.copyItemsDialog';

  showSpinner = false;
  allBomsTabActive = true;
  tabs = [];
  countOfselectedBoms = 0;

  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.projectsFacade.selectedBoms$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedBoms) => {
      this.countOfselectedBoms = selectedBoms.length;
    });
  }

  ngOnChanges(): void {
    this.setupTabs();
  }

  setupTabs() {
    this.tabs = [
      {
        active: true,
        id: 'allBomsTab',
        label: this.translocoService.translateObject(`${this.translationBaseSelector}.allBomsTab`),
      },
      {
        active: false,
        id: 'createNewTab',
        label: this.translocoService.translateObject(`${this.translationBaseSelector}.createNewTab`),
      },
    ];
  }

  onCopyClick() {
    this.showSpinner = true;
    let bomLines: BomLineInterface[] = [];

    this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines: any) => {
      selectedBomLines.forEach((selectedBomLine) => {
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
    });

    this.projectsFacade.selectedBoms$.pipe(take(1)).subscribe((selectedBoms) => {
      const boms = selectedBoms.slice();
      selectedBoms.forEach((selectedBom) => {
        this.projectsFacade.addNewBomLines(selectedBom.id, bomLines);

        this.projectsFacade.isAddNewBomLinesFailure$.pipe(take(1)).subscribe((_) => {
          this.showSpinner = false;
          this.toastService.error(
            this.translocoService.translateObject(`${this.translationBaseSelector}.errorMessage`)
          );
        });

        this.projectsFacade.isAddNewBomLinesSuccess$.pipe(take(1)).subscribe((_) => {
          selectedBoms = selectedBoms.filter((bom) => bom.id !== selectedBom.id);
          this.projectsFacade.selectedBoms(selectedBoms);

          if (selectedBoms.length === 0) {
            this.showSpinner = false;
            this.closePopUp(true);

            if (boms.length === 1) {
              const bomName = boms[0].name;
              this.toastService.success(
                this.translocoService.translateObject(`${this.translationBaseSelector}.successMessageBom`, { bomName })
              );
            } else {
              this.toastService.success(
                this.translocoService.translateObject(`${this.translationBaseSelector}.successMessageBoms`)
              );
            }
          }
        });
      });
    });
  }

  onCreateEvent(bomId: string) {
    this.closePopUp(true);
    this.router.navigate([`/bom/${bomId}`]);
  }

  onTabChange(event: any) {
    this.tabs.forEach((x) => (x.active = false));
    this.tabs.find((x) => x.id === event.detail).active = true;

    this.allBomsTabActive = this.isAllBomsTabActive();
  }

  isAllBomsTabActive(): boolean {
    return this.tabs.find((x) => x.active).id === 'allBomsTab';
  }

  closePopUp(deselectItems = false) {
    this.closeEvent.emit(deselectItems);
    this.allBomsTabActive = true;
    this.projectsFacade.selectedBoms([]);
    this.projectsFacade.selectedBomLines([]);

    this.addNewBom?.addBomForm.reset();
    this.allBomsGrid?.mepGrid.dxGrid?.instance.deselectAll();
  }

  ngOnDestroy() {
    this.closeEvent.emit(false);
    this.unsubscribe$.next();
  }
}
