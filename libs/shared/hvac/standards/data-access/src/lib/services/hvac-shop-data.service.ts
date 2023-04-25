import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Gauge, Metal, UpdateMetalRequest, Shop, CreateShopRequest, CreateStandardRequest, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap } from 'rxjs/operators';
//import { LogsFacade } from '@hcworkspace/shared/legacy/logger'; // TODO - add later, see feature flags
import cloneDeep from 'lodash/cloneDeep';

@Injectable({ providedIn: 'root' })
export class HvacShopDataService {
  standards: Standard[];
  metals: Metal[];

  constructor(
    @Inject(HvacStandardsConfig) private readonly config: HvacStandardsConfig,
    private readonly httpClient: HttpClient
  ) {
    console.log('HvacShopDataService', 'constructor'); //TODO logging
    this.standards = [
      { standardId: "Aluminum SMACNA Low Pressure", name: "Aluminum SMACNA Low Pressure (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "Bulk CS Welded", name: "Bulk CS Welded (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "Galvanized SMACNA Low Pressure", name: "Galvanized SMACNA Low Pressure (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "Galvanized SMACNA Medium Pressure", name: "Galvanized SMACNA Medium Pressure (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "Stainless Steel SMACNA Low Pressure", name: "Stainless Steel SMACNA Low Pressure (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs15", name: "tswwwwwwwwwwwwwwwwwwweeeeeeeeeeeeeeeeeeeeeeeewwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs16", name: "zs16 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs17", name: "zs17 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs18", name: "zs18 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs19", name: "zs19 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs20", name: "zs20 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs21", name: "zs21 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs22", name: "zs22 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs23", name: "zs23 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs24", name: "zs24 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs25", name: "zs25 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs26", name: "zs26 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs27", name: "zs27 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs28", name: "zs28 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs29", name: "zs29 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs30", name: "zs30 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs31", name: "zs31 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs32", name: "zs32 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs33", name: "zs33 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs34", name: "zs34 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs35", name: "zs35 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs36", name: "zs36 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs37", name: "zs37 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs38", name: "zs38 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs39", name: "zs39 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs40", name: "zs40 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs41", name: "zs41 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs42", name: "zs42 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs43", name: "zs43 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs44", name: "zs44 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
      { standardId: "zs45", name: "zs45 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: []},
      { standardId: "zs46", name: "zs46 (Mock)", metalId: "GalvanizedSteel", metalName: "Galvanized Steel (Mock)", pressureClasses: [{name: '.5" W.G. (Mock)'}, {name: '10" W.G. (Mock)'}, {name: '2" W.G. (Mock)'}, {name: '6" W.G. (Mock)'}, {name: 'Low Pressure Class (Mock)'}]},
    ] as Standard[];

    this.metals = [
      { "metalId": "Aluminum", "name": "Aluminum (Mock)"},
      { "metalId": "GalvanizedSteel", "name": "Galvanized Steel (Mock)"},
      { "metalId": "StainlessSteel", "name": "Stainless Steel (Mock)"},
      { "metalId": "Titanium", "name": "Titanium (Mock)"},
      { "metalId": "z15", "name": "twwwwwwwwwwwwwwwwwwweeeeeeeeeeeeeeeeeeeeeeeewwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww"},
      { "metalId": "z16", "name": "z16 (Mock)"},
      { "metalId": "z17", "name": "z17 (Mock)"},
      { "metalId": "z18", "name": "z18 (Mock)"},
      { "metalId": "z19", "name": "z19 (Mock)"},
      { "metalId": "z20", "name": "z20 (Mock)"},
      { "metalId": "z21", "name": "z21 (Mock)"},
      { "metalId": "z22", "name": "z22 (Mock)"},
      { "metalId": "z23", "name": "z23 (Mock)"},
      { "metalId": "z24", "name": "z24 (Mock)"},
      { "metalId": "z25", "name": "z25 (Mock)"},
      { "metalId": "z26", "name": "z26 (Mock)"},
      { "metalId": "z27", "name": "z27 (Mock)"},
      { "metalId": "z28", "name": "z28 (Mock)"},
      { "metalId": "z29", "name": "z29 (Mock)"},
      { "metalId": "z30", "name": "z30 (Mock)"},
      { "metalId": "z31", "name": "z31 (Mock)"},
      { "metalId": "z32", "name": "z32 (Mock)"},
      { "metalId": "z33", "name": "z33 (Mock)"},
      { "metalId": "z34", "name": "z34 (Mock)"},
      { "metalId": "z35", "name": "z35 (Mock)"},
      { "metalId": "z36", "name": "z36 (Mock)"},
      { "metalId": "z37", "name": "z37 (Mock)"},
      { "metalId": "z38", "name": "z38 (Mock)"},
      { "metalId": "z39", "name": "z39 (Mock)"},
      { "metalId": "z40", "name": "z40 (Mock)"},
      { "metalId": "z41", "name": "z41 (Mock)"},
      { "metalId": "z42", "name": "z42 (Mock)"},
      { "metalId": "z43", "name": "z43 (Mock)"},
      { "metalId": "z44", "name": "z44 (Mock)"},
      { "metalId": "z45", "name": "z45 (Mock)"},
      { "metalId": "z46", "name": "z46 (Mock)"},
    ] as Metal[];
  }

  editMockMetal(metalId: string, request: UpdateMetalRequest): Metal {
    return {metalId: metalId, name: request.name} as Metal;
  }

  getMockMetals(): Metal[] {
    return cloneDeep(this.metals);
  }

  getMockShopId(): string {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest);

    return 'dummyShopId';
  }

  // extracted logic for mocking purposes
  getMockShops(): Shop[] {
    return [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];
  }

  // extracted logic for mocking purposes
  getMockGauges(metalId: string): Gauge[] {
    const mockGauges : Gauge[] = [
      { 'gaugeId': 'gauge1Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
      { 'gaugeId': 'gauge2Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      { 'gaugeId': 'gauge3Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber3', 'cost': 3.00, 'weight': 3.00, },
      { 'gaugeId': 'gauge4Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber4', 'cost': 4.00, 'weight': 4.00, },
      { 'gaugeId': 'gauge68Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '28', 'cost': null, 'weight': 5.00, },
      { 'gaugeId': 'gauge69Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '26', 'cost': null, 'weight': 6.00, },
      { 'gaugeId': 'gauge70Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '24', 'cost': null, 'weight': 7.00, },
      { 'gaugeId': 'gauge71Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '22', 'cost': null, 'weight': 5.00, },
      { 'gaugeId': 'gauge72Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '20', 'cost': null, 'weight': 6.00, },
      { 'gaugeId': 'gauge73Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '18', 'cost': null, 'weight': 7.00, },
      { 'gaugeId': 'gauge74Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '16', 'cost': null, 'weight': 5.00, },
      { 'gaugeId': 'gauge75Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '14', 'cost': null, 'weight': 6.00, },
      { 'gaugeId': 'gauge76Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '12', 'cost': null, 'weight': 7.00, },
      { 'gaugeId': 'gauge77Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': '10', 'cost': null, 'weight': 5.00, },
      { 'gaugeId': 'gauge8Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber8', 'cost': 8.00, 'weight': 8.00, },
      { 'gaugeId': 'gauge9Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber9', 'cost': 9.00, 'weight': 9.00, },
      { 'gaugeId': 'gauge10Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber10', 'cost': 10.00, 'weight': 10.00, },
      { 'gaugeId': 'gauge11Id', 'metalId': 'StainlessSteel','gaugeNumber': 'gaugeNumber11', 'cost': 11.00, 'weight': 11.00, },
      { 'gaugeId': 'gauge12Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber12', 'cost': 12.00, 'weight': 12.00, },
      { 'gaugeId': 'gauge13Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber13', 'cost': 13.00, 'weight': 13.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge15Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber15', 'cost': 15.00, 'weight': 15.00, },
      { 'gaugeId': 'gauge16Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber16', 'cost': 16.00, 'weight': 16.00, },
      { 'gaugeId': 'gauge17Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber17', 'cost': 17.00, 'weight': 17.00, },
      { 'gaugeId': 'gauge18Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber18', 'cost': 18.00, 'weight': 18.00, },
      { 'gaugeId': 'gauge19Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber19', 'cost': 19.00, 'weight': 19.00, },
      { 'gaugeId': 'gauge20Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber20', 'cost': 20.00, 'weight': 20.00, },
      { 'gaugeId': 'gauge21Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber21', 'cost': 21.00, 'weight': 21.00, },
      { 'gaugeId': 'gauge22Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber22', 'cost': 22.00, 'weight': 22.00, },
      { 'gaugeId': 'gauge23Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber23', 'cost': 23.00, 'weight': 23.00, },
      { 'gaugeId': 'gauge24Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber24', 'cost': 24.00, 'weight': 24.00, },
      { 'gaugeId': 'gauge25Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber25', 'cost': 25.00, 'weight': 25.00, },
      { 'gaugeId': 'gauge26Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber26', 'cost': 26.00, 'weight': 26.00, },
      { 'gaugeId': 'gauge27Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber27', 'cost': 27.00, 'weight': 27.00, },
      { 'gaugeId': 'gauge28Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber28', 'cost': 28.00, 'weight': 28.00, },
      { 'gaugeId': 'gauge29Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber29', 'cost': 29.00, 'weight': 29.00, },
      { 'gaugeId': 'gauge30Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber30', 'cost': 30.00, 'weight': 30.00, },
      { 'gaugeId': 'gauge31Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber31', 'cost': 31.00, 'weight': 31.00, },
      { 'gaugeId': 'gauge32Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber32', 'cost': 32.00, 'weight': 32.00, },
      { 'gaugeId': 'gauge33Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber33', 'cost': 33.00, 'weight': 33.00, },
      { 'gaugeId': 'gauge34Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber34', 'cost': 34.00, 'weight': 34.00, },
      { 'gaugeId': 'gauge35Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber35', 'cost': 35.00, 'weight': 35.00, },
      { 'gaugeId': 'gauge36Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber36', 'cost': 36.00, 'weight': 36.00, },
      { 'gaugeId': 'gauge37Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber37', 'cost': 37.00, 'weight': 37.00, },
      { 'gaugeId': 'gauge38Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber38', 'cost': 38.00, 'weight': 38.00, },
      { 'gaugeId': 'gauge39Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber39', 'cost': 39.00, 'weight': 39.00, },
      { 'gaugeId': 'gauge40Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber40', 'cost': 40.00, 'weight': 40.00, },
      { 'gaugeId': 'gauge41Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber41', 'cost': 41.00, 'weight': 41.00, },
      { 'gaugeId': 'gauge42Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber42', 'cost': 42.00, 'weight': 42.00, },
      { 'gaugeId': 'gauge43Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber43', 'cost': 43.00, 'weight': 43.00, },
      { 'gaugeId': 'gauge44Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber44', 'cost': 44.00, 'weight': 44.00, },
      { 'gaugeId': 'gauge45Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber45', 'cost': 45.00, 'weight': 45.00, },
      { 'gaugeId': 'gauge46Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber46', 'cost': 46.00, 'weight': 46.00, },
      { 'gaugeId': 'gauge47Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber47', 'cost': 47.00, 'weight': 47.00, },
      { 'gaugeId': 'gauge48Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber48', 'cost': 48.00, 'weight': 48.00, },
      { 'gaugeId': 'gauge49Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber49', 'cost': 49.00, 'weight': 49.00, },
      { 'gaugeId': 'gauge50Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber50', 'cost': 50.00, 'weight': 50.00, },
      { 'gaugeId': 'gauge51Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber51', 'cost': 51.00, 'weight': 51.00, },
      { 'gaugeId': 'gauge52Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber52', 'cost': 52.00, 'weight': 52.00, },
      { 'gaugeId': 'gauge53Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber53', 'cost': 53.00, 'weight': 53.00, },
      { 'gaugeId': 'gauge54Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber54', 'cost': 54.00, 'weight': 54.00, },
      { 'gaugeId': 'gauge55Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber55', 'cost': 55.00, 'weight': 55.00, },
      { 'gaugeId': 'gauge56Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber56', 'cost': 56.00, 'weight': 56.00, },
      { 'gaugeId': 'gauge57Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber57', 'cost': 57.00, 'weight': 57.00, },
      { 'gaugeId': 'gauge58Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber58', 'cost': 58.00, 'weight': 58.00, },
      { 'gaugeId': 'gauge59Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber59', 'cost': 59.00, 'weight': 59.00, },
      { 'gaugeId': 'gauge60Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber60', 'cost': 60.00, 'weight': 60.00, },
    ];
    return mockGauges.filter(gauge => gauge.metalId == metalId);
  }

  getMockStandards(): Standard[] {
    return cloneDeep(this.standards);
  }

  getMockStandard(standardId: string): Standard {
    return this.getMockStandards().filter(s => s.standardId == standardId)[0];
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<string> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'createShop start'); // TODO remove logging

    const shopId = this.getMockShopId();

    return of(shopId).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shop created with id: ', shopId);
        return of(item);
      })
    );
  }

  createStandard(createRequest: CreateStandardRequest): Observable<string> {
    //return this.httpClient.post<CreateStandardRequest>(`${this.config.hvacShopDataURI}/standards/`);

    let newStandard = {
      standardId: `New Standard ${Math.floor((Math.random() * 1000) + 1)}`,
      name: createRequest.name,
      metalId: createRequest.metalId,
      metalName: createRequest.metalName,
    } as Standard;
    
    this.standards.push(newStandard);
    
    return of(newStandard.standardId).pipe(
      delay(1500),
      concatMap( standard => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Standard added:', newStandard); // TODO remove logging
        return of(standard);
      })
    );
  }

  editMetal(metalId: string, request: UpdateMetalRequest): Observable<Metal> {
    //return this.httpClient.put<Metal>(`${this.config.hvacShopDataURI}/metals/${metalId}`, request);

    const mockMetal = this.editMockMetal(metalId, request);

    return of(mockMetal).pipe(
      delay(1500),
      concatMap( metal => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metal edited:', mockMetal); // TODO remove logging
        return of(metal);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<Standard> {
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    let standard = this.standards.find(s => s.standardId === standardId);
    standard.name = request.name;
    standard.metalId = request.metalId;
    standard.metalName = request.metalName;
    standard.pressureClasses = request.pressureClasses;

    return of(cloneDeep(standard)).pipe(
      delay(1500),
      concatMap( standard => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Standard edited:', standard); // TODO remove logging
        return of(standard);
      })
    );
  }

  getAllMetals(shopId: string): Observable<Metal[]> {
    //return this.httpClient.get<Metal[]>(`${this.config.hvacShopDataURI}/metals/${shopId}`);

    const mockMetals = this.getMockMetals();

    return of(mockMetals).pipe(
      delay(1500),
      concatMap( metals => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metals loaded:', mockMetals); // TODO remove logging
        return of(metals);
      })
    );
  }

  getShops(): Observable<Shop[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getShops start'); // TODO remove logging
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    const availableShops : Shop[] = this.getMockShops();

    return of(availableShops).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shops retrieved:', availableShops); // TODO remove logging
        return of(item);
      })
    );
  }

  getStandards(shopId: string): Observable<Standard[]> {
    //return this.httpClient.get<Standard[]>(`${this.config.hvacShopDataURI}/standards/${shopId}`);

    const mockStandards = this.getMockStandards();

    return of(mockStandards).pipe(
      delay(1500),
      concatMap( standards => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Standards loaded:', mockStandards); // TODO remove logging
        return of(standards);
      })
    );
  }

  getStandard(standardId: string): Observable<Standard> {
    //return this.httpClient.get<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    const mockStandard = this.getMockStandard(standardId);

    return of(mockStandard).pipe(
      delay(1500),
      concatMap( standard => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Standard loaded:', mockStandard); // TODO remove logging
        return of(standard);
      })
    );
  }

  deleteStandard(standardId: string): Observable<string> {
    //return this.httpClient.delete<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    this.standards = this.standards.filter(s => s.standardId !== standardId);

    return of(standardId).pipe(
      delay(1500),
      concatMap( standard => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Standard deleted:', standard); // TODO remove logging
        return of(standard);
      })
    );
  }

  getGauges(metalId: string): Observable<Gauge[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getGauges start'); // TODO remove logging
    //return this.httpClient.get<Gauge[]>(`${this.config.hvacShopDataURI}/gauges/${metalId}`);

    const availableGauges : Gauge[] = this.getMockGauges(metalId);

    return of(availableGauges).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Gauges retrieved:', availableGauges); // TODO remove logging
        return of(item);
      })
    );
  }
}
