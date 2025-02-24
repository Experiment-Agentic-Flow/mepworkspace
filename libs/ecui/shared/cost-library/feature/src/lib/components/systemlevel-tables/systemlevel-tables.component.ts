import { Component, OnDestroy, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import {
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

enum SystemTableType {
  laborRatesAndCrews = "laborRatesAndCrews",
  equipmentRatesAndFleets = "equipRatesAndFleets",
  costType = "costType",
  wbsHierarchies = "wbsHierarchies",
  keyQuantityTypes = "keyQuantityTypes",
  units = "units",
  formulas = "formulas",
}

class SystemTable {
  type: SystemTableType;
  nameKey: string; 
  icon: string;
  isSvgIcon: boolean;
  route: string;
}; 

@Component({
  selector: 'twineworkspace-systemlevel-tables',
  templateUrl: './systemlevel-tables.component.html',
  styleUrls: ['./systemlevel-tables.component.scss', '../cost-libraries/viewcostlibraries/viewcostlibraries.component.scss'],
  standalone: false
})
export class SystemlevelTablesComponent implements OnDestroy, AfterViewInit {

  systemTables: SystemTable[] = [];
  
  allSystemTables: SystemTable[] = [
    {
      type: SystemTableType.laborRatesAndCrews,
      nameKey: 'tableName.laborRatesAndCrews',
      icon: "ticons-user",
      isSvgIcon: false,
      route: '/labor/databases/list',
    },
    {
      type: SystemTableType.equipmentRatesAndFleets,
      nameKey: 'tableName.equipmentRatesAndFleets',
      icon: "equipment_cost",
      isSvgIcon: false,
      route: '/equipment/databases/list',
    },
    {
      type: SystemTableType.costType,
      nameKey: 'tableName.costTypes',
      icon: "ticons-cost_type_info",
      isSvgIcon: false,
      route: '/libraries/cost-types/list',
    },
    {
      type: SystemTableType.wbsHierarchies,
      nameKey: 'tableName.wbsHierarchies',
      icon: "ticons-wbs_type",
      isSvgIcon: false,
      route: '/wbs/list',
    },
    {
      type: SystemTableType.units,
      nameKey: 'tableName.units',
      icon: "ticons-measure",
      isSvgIcon: false,
      route: '/units/list',
    },
    {
      type: SystemTableType.formulas,
      nameKey: 'tableName.formulas',
      icon: "ticons-functions", //takeoff-calculator.svg
      isSvgIcon: false,
      route: '/formulas/list',
    },
    {
      type: SystemTableType.keyQuantityTypes,
      nameKey: 'tableName.keyQuantityTypes',
      icon: "ticons-vpn_key",
      isSvgIcon: false,
      route: '/libraries/key-quantity-type/list',
    },
  ];

  deleteWbsHierarchy: WbsHierarchy;
  loading = false;
  private unsubscribe = new Subject<void>();
  featureLaborRateTablesAndCrews = false;
  featureEquipmentRateTablesAndFleets = false;

  constructor(
    public router: Router,
    private costLibraryFacade: CostLibrariesFacade,
    private featureFlagsApi: FeatureFlagsApi    
  ) {
    this.systemTables = [...this.allSystemTables];
  
    // do this first
    this.featureFlagsApi.featureFlagData$.pipe(take(1)).subscribe(data => {          
      if (data != undefined) {
        this.featureLaborRateTablesAndCrews = data.Twine_LaborRate ?? false;
        if ( ! this.featureLaborRateTablesAndCrews)
          this.systemTables = this.systemTables.filter(stt => stt.type !== SystemTableType.laborRatesAndCrews);
        
        this.featureEquipmentRateTablesAndFleets = false;//data.Twine_EquipmentRate ?? false;
        if ( ! this.featureEquipmentRateTablesAndFleets)
          this.systemTables = this.systemTables.filter(stt => stt.type !== SystemTableType.equipmentRatesAndFleets);
      }
    });
  }

  ngOnInit() {
  
  }

  scrollToSystemTables() {
    const id = "system-level-table-" + this.systemTables[0].type; // this.systemTables.last().type;
    const scrollToElement = document.getElementById(id);//this.topOfSystemTables.nativeElement as HTMLElement;
    if (scrollToElement) {
      // wait for the costlibraries to get rendered - this is imperfect but good enough
      setTimeout(() => {
        if (scrollToElement) {
          scrollToElement.focus();
        }
      }, 1000);
    }
  }

  ngAfterViewInit() {
    if (this.router.url?.endsWith("system-tables")) {
      // wait for the costlibraries to load
      this.costLibraryFacade.loaded$.subscribe(loaded => {
        this.scrollToSystemTables();
      });
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  clickSystemTable(systemTable: { route: string}) {
    this.router.navigate([systemTable.route]);
  }

  onKeyUpSystemTable(event: KeyboardEvent, systemTable: { route: string}) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.router.navigate([systemTable.route]);
      event.preventDefault();
      event.stopPropagation();
    }
  }  
}

