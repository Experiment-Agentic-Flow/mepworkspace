import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';

@Component({
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.container.html',
  styleUrls: ['./labeqdb.container.scss']
})
export class LabEqDatabasesContainer implements OnDestroy {
  databases$ = this.labEqDbsFacade.databases$;
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  constructor(public labEqDbsFacade: LabEqDbsFacade, private licenseFacade: LicenseFacade,

  ) {
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
          }
        });
      });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  OnCreateItem(item: LabEqItem) {
    this.labEqDbsFacade.createLabEqDb(item as LabEqDbDto);
  }

  OnUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateLabEqDb(item as LabEqDbDto);
  }

  OnDeleteItem(id: string) {
    this.labEqDbsFacade.deleteLabEqDb(id);
  }
}
