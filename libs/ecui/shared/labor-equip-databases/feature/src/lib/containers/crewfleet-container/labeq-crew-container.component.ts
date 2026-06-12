import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BreadcrumbItem, NameSearchProvider, TextInputLogic } from "@hcworkspace/ecui/ui-common";
import { LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoService } from "@jsverse/transloco";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";
import { cloneDeep } from 'lodash';
import { LabEqCrewFleetComponent } from "../../components/labeq-crewfleet/labeq-crewfleet.component";

@Component({
  selector: "twineworkspace-labeqdb-crew-container",
  templateUrl: "./labeq-crew-container.component.html",
  styleUrls: ["./labeq-crew-container.component.scss"],
  imports: [LabEqCrewFleetComponent]
})
export class LabEqCrewContainerComponent implements OnDestroy, OnInit {
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  public crew: LabEqCrewDto;
  public allCrews: LabEqCrewDto[] = [];
  crewId: string;
  public allTrades: LabEqTradeDto[] = [];
  public trades: LabEqTradeDto[] = [];
  public labEqType = LabEqType.Labor;
  database: LabEqDbDto;
  public allRateTable: LabEqRateTableDto[] = [];
  public selectedRateTableMembers: LabEqRateTableMemberDto[] = [];

  crewNameLogic: TextInputLogic = new TextInputLogic();
  crewCodeLogic: TextInputLogic = new TextInputLogic();
  rateTableLogic: TextInputLogic = new TextInputLogic();

  rateTableSearchProvider = new NameSearchProvider();


  public rateTables: LabEqRateTableDto[] = [];

  public breadcrumbItems: BreadcrumbItem[] = [];

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private route: ActivatedRoute,
    private translation: TranslocoService,
    private router: Router
  ) {
    this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
      this.featureRateTablesAndCrews = data.Twine_LaborRateTables ?? false;
    });
  }


  ngOnInit(): void {
    this.labEqDbsFacade.allTrades$.pipe(takeUntil(this.unsubscribe)).subscribe((allTrades) => {
      this.allTrades = cloneDeep(allTrades).sort((a,b) => FieldUtils.compareCodeAndName(a, b));
      this.filterTrades();
    });

    this.labEqDbsFacade.allRateTables$.pipe(takeUntil(this.unsubscribe)).subscribe((allRateTables) => {
      this.allRateTable = cloneDeep(allRateTables);
      this.filterRateTable();
    });

    this.labEqDbsFacade.allRateTableMembers$.pipe(takeUntil(this.unsubscribe)).subscribe((rateTableMembers) => {
      this.selectedRateTableMembers = cloneDeep(rateTableMembers);
    });

    this.labEqDbsFacade.selectedDb$.pipe(takeUntil(this.unsubscribe)).subscribe(currentDb => {
      if (currentDb) {
        this.database = cloneDeep(currentDb);
        this.setBreadcrumbs();
      }
    });

    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
      this.crewId = params["crewId"];
    });

    this.labEqDbsFacade.allCrews$.pipe(takeUntil(this.unsubscribe)).subscribe(dtos => {
      if (dtos) {
        this.allCrews = cloneDeep(dtos);
        this.crewsLoaded(this.crewId, this.allCrews);
      }
    });
  }

  setBreadcrumbs() {
    if (!this.database || !this.crew) {
      return;
    }
    const routeToTables = '/labor/tables';
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('libraries.systemLevelTables.title'), '/libraries')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('labeq.databases.title'), '/labor/databases/list')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.database.name, routeToTables + '/' + this.crew.databaseId)
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createLabelItem(this.crew.code)
    );
    this.breadcrumbItems = [...this.breadcrumbItems];
  }

  crewsLoaded(crewId: string, crews: LabEqCrewDto[]) {
    let crew = crews.find(crew => crew.id == crewId);
    if (crew) {
      this.crew = crew as LabEqCrewDto;
      this.labEqDbsFacade.setSelectedDbId(crew.databaseId);
      this.filterTrades();
      this.filterRateTable();
      this.setBreadcrumbs();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  filterTrades() {
    if (this.allTrades && this.crew) {
      this.trades = this.allTrades.filter(t => t.databaseId == this.crew.databaseId);
    } else {
      this.trades = [];
    }
  }

  filterRateTable() {
    if (this.allRateTable && this.crew) {
      this.rateTables = this.allRateTable.filter(t => t.databaseId == this.crew.databaseId);
    } else {
      this.rateTables = [];
    }
  }

  onUpdateCrew(crew: LabEqCrewDto) {
    this.labEqDbsFacade.updateCrew(cloneDeep(crew));
  }

  rateTableSelected(selectedRateTableId) {
    this.labEqDbsFacade.loadAllRateTableMembers(selectedRateTableId);
  }

  onUpdateCrewCode(code: string) {
    this.crew.code = code;
    this.onUpdateCrew(this.crew);
  }

  onUpdateCrewName(name: string) {
    this.crew.name = name;
    this.onUpdateCrew(this.crew);
  }

}
