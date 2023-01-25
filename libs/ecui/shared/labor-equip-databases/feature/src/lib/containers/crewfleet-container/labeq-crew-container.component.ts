import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BreadcrumbItem, NameSearchProvider, TextInputLogic } from "@hcworkspace/ecui/ui-common";
import { LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";
import { take, takeUntil } from "rxjs/operators";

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
  database: LabEqDbDto;
  public allRateTable: LabEqRateTableDto[] = [];
  public allRateTableMembers: LabEqRateTableMemberDto[] = [];

  crewNameLogic: TextInputLogic = new TextInputLogic();
  crewCodeLogic: TextInputLogic = new TextInputLogic();
  rateTableLogic: TextInputLogic = new TextInputLogic();

  rateTableSearchProvider = new NameSearchProvider();

  
  public rateTables: LabEqRateTableDto[] = [];

  public breadcrumbItems: BreadcrumbItem[] = [];

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private licenseFacade: LicenseFacade,
    private route: ActivatedRoute,
    private translation: TranslocoService,
    private router: Router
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

    this.labEqDbsFacade.allRateTables$.pipe(take(1)).subscribe((allRateTables) => {
      this.allRateTable = allRateTables;
      this.filterRateTable();
    });

    this.labEqDbsFacade.allRateTableMembers$.pipe(take(1)).subscribe((allRateTableMembers) => {
      this.allRateTableMembers = allRateTableMembers;
      // this.filterRateTable();
    });
    
    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
        const crewId = params["crewId"];
        this.initData(crewId);
    });

    this.labEqDbsFacade.selectedDb$.pipe(take(1)).subscribe(currentDb => {
      let idAndType = this.parseDatabaseFromUrl(this.router.url);

      if (currentDb && idAndType.databaseId == currentDb.id)
        this.database = currentDb;
      else {
        this.labEqDbsFacade.databases$.pipe(take(1)).subscribe(databases => {
          if (databases) {
            let database = databases.firstOrDefault(db => db.id === idAndType.databaseId);
            this.database = currentDb;
          }
        });
      }
      this.setBreadcrumbs();
    });     
  }

  parseDatabaseFromUrl(url: string): { databaseId: string; labEqType: LabEqType } {
    let databaseId: string;
    const parts = url.substring(1).split('/');
    let labEqType: LabEqType;
    if (parts[0].startsWith('labor')) 
      labEqType = LabEqType.Labor;
    else if (parts[0].startsWith('equip')) 
      labEqType = LabEqType.Equipment;

    databaseId = parts[2];
    return { databaseId: databaseId, labEqType: labEqType };
  }

  setDatabase(database: LabEqDbDto) {
    this.database = database;
  }    

  setBreadcrumbs() {
    const routeToTables = '/labor/tables';
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('libraries.systemLevelTables.title'), '/libraries')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('labeq.databases.title'), '/labor/databases')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate(this.database?.name), routeToTables+'/'+ this.crew.databaseId)
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createLabelItem(this.translation.translate(this.crew.name))
    );
    this.breadcrumbItems = [...this.breadcrumbItems];
  }
  
  crewsLoaded(crewId: string, crews: LabEqCrewDto[]) {
    this.crew = crews.firstOrDefault(crew => crew.id == crewId);
    this.filterTrades();
    this.filterRateTable();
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

  filterRateTable() {
    if (this.allRateTable && this.crew)
      this.rateTables = this.allRateTable.filter(t => t.databaseId == this.crew.databaseId);    
    else
      this.rateTables = [];

     
  }

  onUpdateCrew(crew: LabEqCrewDto) {
    this.labEqDbsFacade.updateCrew(crew);
  }

  rateTableSelected(rateTable) {    
    if(this.allRateTableMembers) {
      this.allRateTableMembers.find(rateTableMember => rateTableMember.databaseId === rateTable)
    }
  }

  onUpdateCrewCode(code: string) {
    this.crew.code = code;
    this.labEqDbsFacade.updateCrew(this.crew);
  }

  onUpdateCrewName(name: string) {
    this.crew.name = name;
    this.labEqDbsFacade.updateCrew(this.crew);
  }
}
