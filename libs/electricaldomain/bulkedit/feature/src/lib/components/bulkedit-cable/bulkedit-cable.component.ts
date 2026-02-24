import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
})
export class BulkEditCableComponent implements OnInit {
  private readonly cableFacade = inject(CableFacade);
  private readonly route = inject(ActivatedRoute);

  bulkCablesSignal = this.cableFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.cableFacade.bulkCablesLoadedSignal;

  ngOnInit(): void {
    const projectId = this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
    if(projectId) {
      this.cableFacade.getBulkCables(projectId);
    }
  }
}
