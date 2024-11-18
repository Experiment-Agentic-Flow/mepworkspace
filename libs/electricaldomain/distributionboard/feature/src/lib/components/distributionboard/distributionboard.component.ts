import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DistributionBoardFacade, ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-distributionboard',
  standalone: true,
  imports: [CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule],
  templateUrl: './distributionboard.component.html',
  styleUrls: ['./distributionboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DistributionBoardComponent implements OnInit {

  projectId: string;
  dbId: string;
  distributionBoard: ViewDistributionBoard;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;
  isApplyEnabled$: Observable<boolean>;

  /**
   *
   */
  constructor(private distributionBoardFacade: DistributionBoardFacade, route: ActivatedRoute,
    private saveService: ProtectivedeviceSaveService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.dbId = route.snapshot.paramMap.get('dbId') ?? '';
    this.distributionBoard = {} as ViewDistributionBoard;
    this.isLoaded$ = distributionBoardFacade.isLoaded$;
    this.isApplying$ = distributionBoardFacade.applying$;
    this.isApplyEnabled$ = distributionBoardFacade.applyEnabled$;
  }

  ngOnInit(): void {
    this.distributionBoardFacade.getDbOptions(this.projectId, this.dbId);
    this.distributionBoardFacade.distributionBoard$.pipe().subscribe(db => {
      if (db !== null && db !== undefined) {
        this.distributionBoard = db;
      }
    });
  }

  saveDb(): void {
    console.log("Saving distribution board...")
    console.log(this.distributionBoard);
    this.distributionBoardFacade.applyDbChanges(this.projectId, this.dbId, this.distributionBoard);

    this.saveService.emitSaveProtectionEvent();
  }
}
