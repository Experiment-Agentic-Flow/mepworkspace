import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { SnackbarService } from "@hcworkspace/ecui/ui-common";
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";
import { take, takeUntil } from "rxjs/operators";
import { LabEqCrewDto, LabEqDbsFacade, LabEqTradeDto, LabEqType } from "../../../../../data-access/src";

@Component({
  selector: "twineworkspace-labeqdb-fleet-container",
  templateUrl: "./labeq-fleet-container.component.html",
  styleUrls: ["./labeq-fleet-container.component.scss"]
})
export class LabEqFleetContainerComponent implements OnDestroy, OnInit {
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  public fleet: LabEqCrewDto;
  public allPieces: LabEqTradeDto[] = [];
  public pieces: LabEqTradeDto[] = [];
  public labEqType = LabEqType.Equipment;

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private licenseFacade: LicenseFacade,
    private route: ActivatedRoute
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

  ngOnInit(): void {
    // this.labEqDbsFacade.allPieces$.pipe(take(1)).subscribe((allPieces) => {
    //   this.allPieces = allPieces;
    //   this.filterPieces();
    // });

    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
        const fleetId = params["fleetId"];
        this.initData(fleetId);
    });
  }

  fleetsLoaded(fleetId: string, fleets: LabEqCrewDto[]) {
    this.fleet = fleets.firstOrDefault(fleet => fleet.id == fleetId);
    this.filterPieces();
  }

  initData(fleetId: string) {
    if (fleetId) {
      // this.labEqDbsFacade.allFleets$.pipe(take(1)).subscribe((fleets) => {
      //   this.fleetsLoaded(fleetId, fleets);
      // },
      // error => {

      // });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  filterPieces() {
    if (this.allPieces && this.fleet)
      this.pieces = this.allPieces.filter(t => t.databaseId == this.fleet.databaseId);    
    else
      this.pieces = [];
  }

  onUpdateFleet(fleet: LabEqCrewDto) {
    this.labEqDbsFacade.updateCrew(fleet);
  }
}
