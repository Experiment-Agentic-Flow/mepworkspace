import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected title = FILE_GENERATION_WIZARD_STEPS.selectManufacturer;
  readonly manufacturers = toSignal(this.fileGenerationFacade.manufacturers$, { initialValue: [] });
  readonly manufacturerSelected = output<Manufacturer>();

  ngOnInit(): void {
    this.fileGenerationFacade.getManufacturers();
  }

  manufacturerChanged(event: DxDataGridTypes.SelectionChangedEvent): void {
    this.manufacturerSelected.emit(event.selectedRowsData[0]);
  }
}
