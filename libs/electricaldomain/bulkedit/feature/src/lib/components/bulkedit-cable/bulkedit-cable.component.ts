import { Component, inject, OnInit, computed, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BulkEditCableComponent implements OnInit {
  private readonly cableFacade = inject(CableFacade);
  private readonly route = inject(ActivatedRoute);

  bulkCablesSignal = this.cableFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.cableFacade.bulkCablesLoadedSignal;

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => ({
      id: cable.currentState?.id ?? '',
      name: cable.currentState?.name ?? '',
      description: cable.currentState?.description ?? '',
      cableTypeId: cable.currentState?.cableType?.id ?? '',
      installationMethodId: cable.currentState?.installationMethod?.id ?? '',
      length: cable.currentState?.cableLength?.length ?? null,
      temperature: cable.currentState?.cableThermalSettings?.temperature ?? null,
      sizeAuto: cable.currentState?.size?.isAuto ? 'Auto' : 'Manual',
    }))
  );

  ngOnInit(): void {
    const projectId = this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
    if (projectId) {
      this.cableFacade.getBulkCables(projectId);
    }
  }
}
