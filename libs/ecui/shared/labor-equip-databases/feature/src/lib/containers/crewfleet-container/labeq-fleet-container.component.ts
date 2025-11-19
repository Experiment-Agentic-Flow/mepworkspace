import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { LabEqCrewDto, LabEqDbsFacade, LabEqTradeDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";
import { NgIf } from "@angular/common";
import { LabEqCrewFleetComponent } from "../../components/labeq-crewfleet/labeq-crewfleet.component";

@Component({
  selector: "twineworkspace-labeqdb-fleet-container",
  templateUrl: "./labeq-fleet-container.component.html",
  styleUrls: ["./labeq-fleet-container.component.scss"],
  imports: [NgIf, LabEqCrewFleetComponent]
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
    private featureFlagsApi: FeatureFlagsApi,
    private route: ActivatedRoute
  ) {
    
    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
        if (flagLoaded && data != undefined) {
          this.featureRateTablesAndCrews = data.Twine_LaborRateTables ?? false;
        }
      });
    });
    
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
