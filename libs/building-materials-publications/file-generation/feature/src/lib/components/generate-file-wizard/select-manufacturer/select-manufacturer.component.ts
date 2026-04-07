import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, input, OnInit, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  FILE_GENERATION_WIZARD_STEPS,
  Manufacturer,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-select-manufacturer',
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxDataGridModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  templateUrl: './select-manufacturer.component.html',
  styleUrls: ['./select-manufacturer.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectManufacturerComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected title = FILE_GENERATION_WIZARD_STEPS.manufacturer;
  readonly manufacturers = signal<Manufacturer[]>(null);
  readonly selectedValue = input<Manufacturer>(null);
  readonly manufacturerSelected = output<Manufacturer>();
  readonly loading = signal(false);

  ngOnInit(): void {
    this.loading.set(true);
    this.fileGenerationFacade.getManufacturers();

    this.fileGenerationFacade.manufacturers$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((manufacturers) => {
      if (manufacturers) {
        this.manufacturers.set(manufacturers);
        this.loading.set(false);
      }
    });
  }

  manufacturerChanged(event: DxDataGridTypes.SelectionChangedEvent): void {
    this.manufacturerSelected.emit(event.selectedRowsData[0]);
  }
}
