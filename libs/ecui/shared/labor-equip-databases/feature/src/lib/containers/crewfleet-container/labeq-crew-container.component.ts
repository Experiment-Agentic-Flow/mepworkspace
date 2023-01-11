import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { Subject } from "rxjs";
import { take, takeUntil } from "rxjs/operators";
import { LabEqCrewDto, LabEqDbsFacade, LabEqTradeDto, LabEqType } from "../../../../../data-access/src";

@Component({
  selector: "twineworkspace-labeqdb-crew-container",
  templateUrl: "./labeq-crew-container.component.html",
  styleUrls: ["./labeq-crew-container.component.scss"]
})
export class LabEqCrewContainerComponent implements OnDestroy, OnInit {
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  public crew: LabEqCrewDto;
  public allTrades: LabEqTradeDto[] = [];
  public trades: LabEqTradeDto[] = [];
  public labEqType = LabEqType.Labor;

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
    this.labEqDbsFacade.allTrades$.pipe(take(1)).subscribe((allTrades) => {
      this.allTrades = allTrades;
      this.filterTrades();
    });

    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
        const crewId = params["crewId"];
        this.initData(crewId);
    });
  }

  crewsLoaded(crewId: string, crews: LabEqCrewDto[]) {
    this.crew = crews.firstOrDefault(crew => crew.id == crewId);
    this.filterTrades();
  }

  initData(crewId: string) {
    if (crewId) {
      this.labEqDbsFacade.allCrews$.pipe(take(1)).subscribe((crews) => {
        this.crewsLoaded(crewId, crews);
      },
      error => {

      });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  filterTrades() {
    if (this.allTrades && this.crew)
      this.trades = this.allTrades.filter(t => t.databaseId == this.crew.databaseId);    
    else
      this.trades = [];
  }

  onUpdateCrew(crew: LabEqCrewDto) {
    this.labEqDbsFacade.updateCrew(crew);
  }
}
