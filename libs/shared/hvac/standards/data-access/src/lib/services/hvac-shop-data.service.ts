import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Gauge, Metal, UpdateMetalRequest, Shop, CreateShopRequest, Standard, UpdateStandardRequest, CreateStandardRequest, PressureClass, Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap } from 'rxjs/operators';
import mockData from './mock-data.json';
import { v4 as uuidv4 } from 'uuid';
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

  getMockMetals(): Metal[] {
    return cloneDeep(this.metals);
  }

  getMockShopId(): string {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest);

    return 'dummyShopId';
  }

  // extracted logic for mocking purposes
  getMockShops(): Shop[] {
    const shops: Shop[] = mockData.shops;
    return shops;
  }

  // extracted logic for mocking purposes
  getMockGauges(metalId: string): Gauge[] {
    const mockGauges : Gauge[] = mockData.gauges;
    return mockGauges.filter(gauge => gauge.metalId == metalId);
  }

  getMockStandards(): Standard[] {
    return cloneDeep(this.standards);
  }

  getMockStandard(standardId: string): Standard {
    return this.getMockStandards().find(s => s.standardId == standardId);
  }


  getMockDimensions(pressureClassId): Dimension[] {
    const dims = [8, 12, 14, 18, 20, 24, 28, 30, 35, 42, 48, 54, 60, 72, 84, 96, 108, 120];
    const dimensions = [];
    dims.forEach(d => {
        dimensions.push({
          dimensionId: uuidv4(),
          pressureClassId: pressureClassId,
          dimension: d,
          gauge: 16,
          shape: Shape.Rectangular
        });
    });
    return dimensions;
  }

  getMockPressureClass(pressureClassId): PressureClass {
    const pressureClasses: PressureClass[] = mockData.pressureClasses;
    return pressureClasses.find(pressureClass => pressureClass.pressureClassId == pressureClassId);
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<string> {
    this.debugLogger('createShop start', arguments);

    const shopId = this.getMockShopId();

    return of(shopId).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Shop created with id: ', shopId);
        return of(item);
      })
    );
  }

  createStandard(createRequest: CreateStandardRequest): Observable<string> {
    //return this.httpClient.post<CreateStandardRequest>(`${this.config.hvacShopDataURI}/standards/`);

    let newStandard = {
      ...createRequest,
      standardId: `New Standard ${Math.floor((Math.random() * 1000) + 1)}`,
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
    this.debugLogger('editMetal start', arguments);
    //return this.httpClient.put<Metal>(`${this.config.hvacShopDataURI}/metals/${metalId}`, request);

    let metal = this.metals.find(m => m.metalId === metalId);
    metal.name = request.name;

    return of(cloneDeep(metal)).pipe(
      delay(1500),
      concatMap( metal => {
        this.debugLogger('Metal edited:', mockMetal);
        return of(metal);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<Standard> {
    this.debugLogger('editStandard start', arguments);
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    let standard = this.standards.find(s => s.standardId === standardId);
    standard.name = request.name;
    standard.metalId = request.metalId;
    standard.metalName = request.metalName;
    standard.pressureClasses = request.pressureClasses;

    return of(cloneDeep(standard)).pipe(
      delay(1500),
      concatMap( standard => {
        this.debugLogger('Standard edited:', mockStandard);
        return of(standard);
      })
    );
  }

  getAllMetals(shopId: string): Observable<Metal[]> {
    this.debugLogger('getAllMetals start', arguments);
    //return this.httpClient.get<Metal[]>(`${this.config.hvacShopDataURI}/metals/${shopId}`);

    const mockMetals = this.getMockMetals();

    return of(mockMetals).pipe(
      delay(1500),
      concatMap( metals => {
        this.debugLogger('Metals loaded:', mockMetals);
        return of(metals);
      })
    );
  }

  getShops(): Observable<Shop[]> {
    this.debugLogger('getShops start', arguments);
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    const availableShops : Shop[] = this.getMockShops();

    return of(availableShops).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Shops retrieved:', availableShops);
        return of(item);
      })
    );
  }

  getStandards(shopId: string): Observable<Standard[]> {
    this.debugLogger('getStandards start', arguments);
    //return this.httpClient.get<Standard[]>(`${this.config.hvacShopDataURI}/standards/${shopId}`);

    const mockStandards = this.getMockStandards();

    return of(mockStandards).pipe(
      delay(1500),
      concatMap( standards => {
        this.debugLogger('Standards loaded:', mockStandards);
        return of(standards);
      })
    );
  }

  getStandard(standardId: string): Observable<Standard> {
    this.debugLogger('getStandard start', arguments);
    //return this.httpClient.get<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    const mockStandard = this.getMockStandard(standardId);

    return of(mockStandard).pipe(
      delay(1500),
      concatMap( standard => {
        this.debugLogger('Standard loaded:', mockStandard);
        return of(standard);
      })
    );
  }

  deleteStandard(standardId: string): Observable<string> {
    this.debugLogger('deleteStandard start', arguments);
    //return this.httpClient.delete<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    this.standards = this.standards.filter(s => s.standardId !== standardId);

    return of(standardId).pipe(
      delay(1500),
      concatMap( standard => {
        this.debugLogger('Standard deleted:', standard);
        return of(standard);
      })
    );
  }

  getGauges(metalId: string): Observable<Gauge[]> {
    this.debugLogger('getGauges start', arguments);
    //return this.httpClient.get<Gauge[]>(`${this.config.hvacShopDataURI}/gauges/${metalId}`);

    const availableGauges : Gauge[] = this.getMockGauges(metalId);

    return of(availableGauges).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Gauges retrieved:', availableGauges);
        return of(item);
      })
    );
  }

  getDimensionsByPressureClassId(pressureClassId: string): Observable<Dimension[]> {
    this.debugLogger('getDimensions start', arguments);
    //return this.httpClient.get<Dimension[]>(`${this.config.hvacShopDataURI}/dimensions/${pressureClassId}`);

    const availableDimensions : Dimension[] = this.getMockDimensions(pressureClassId);

    return of(availableDimensions).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Dimensions retrieved:', availableDimensions);
        return of(item);
      })
    );
  }

  getPressureClass(pressureClassId: string): Observable<PressureClass> {
    this.debugLogger('getPressureClass start', arguments);
    //return this.httpClient.get<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`);

    const availablePressureClass : PressureClass = this.getMockPressureClass(pressureClassId);

    return of(availablePressureClass).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Pressure Class retrieved:', availablePressureClass);
        return of(item);
      })
    );
  }

  // adding this so that it can be deleted and all logging will fail, making cleanup easier
  private debugLogger(action: string, params): void {
     // TODO remove logging
     if(!params) {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action}`);
     }
     else if(typeof params[Symbol.iterator] === 'function' && params.length > 1) {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action} with parameters `, {...params});
     }
     else {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action} with parameter `, params);
     }
  }
}
