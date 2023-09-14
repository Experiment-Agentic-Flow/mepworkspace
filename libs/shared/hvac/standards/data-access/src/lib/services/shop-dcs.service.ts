import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, forkJoin, of } from 'rxjs';
import {
  Gauge, Material, UpdateMaterialRequest, Shop, CreateShopRequest,
  ShopStandard, UpdateStandardRequest, CreateStandardRequest, PressureClass,
  Dimension, Shape, UpdateDimensionRequest, CreatePressureClassRequest,
  UpdatePressureClassRequest, CreateDimensionRequest, PageResponse, CreateShopResponse,
  ProjectStandardResponse, CreateProjectStandardResponse, CreateShopStandardResponse, UiStandard
} from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap, map, mergeMap, switchMap } from 'rxjs/operators';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({ providedIn: 'root' })
export class ShopDcsService {

  private readonly shopsControllerName = '/shops';
  private readonly dimensionsControllerName = '/dimensions';
  private readonly pressureClassesControllerName = '/pressureclasses';
  private readonly gaugesControllerName = '/gauges';
  private readonly materialsControllerName = '/materials';
  private readonly shopStandardsControllerName = '/shopstandards';
  private readonly projectStandarsControllerName = '/projectstandards';

  constructor(
    @Inject(HvacStandardsConfig) private readonly config: HvacStandardsConfig,
    protected toastService: MepToastService,
    //protected translocoService: TranslocoService,
    private readonly httpClient: HttpClient) {
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<CreateShopResponse> {
    return this.httpClient.post<CreateShopResponse>(this.config.shopDcsURI + this.shopsControllerName, shopCreateRequest);
  }

  createStandard(createRequest: CreateStandardRequest): Observable<string> {
    if (createRequest.projectId) {
      return this.postProjectStandard(createRequest);
    }
    return this.postShopStandard(createRequest);
  }

  editMaterial(materialId: string, request: UpdateMaterialRequest): Observable<Material> {
    this.debugLogger('editMaterial start', arguments);
    //return this.httpClient.put<Material>(`${this.config.hvacShopDataURI}/materials/${materialId}`, request);

    // temporary fix until the update request will be implemented 
    const material: Material = {
      id: materialId,
      name: request.name
    };

    return of(material).pipe(
      delay(1500),
      concatMap(material => {
        this.debugLogger('Material edited:', material);
        return of(material);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<ShopStandard> {
    this.debugLogger('editStandard start', arguments);
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    const standard: ShopStandard = {
      id: standardId,
      name: request.name,
    }

    return of(standard).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard edited:', standard);
        return of(standard);
      })
    );
  }

  getAllMaterials(shopId: string): Observable<Material[]> {
    const pageNumber = 1;
    // call getMaterials for first page to get the total pages number
    return this.getMaterials(shopId, pageNumber).pipe(
      mergeMap((firstMaterialsPage) => {

        if (!firstMaterialsPage || firstMaterialsPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstMaterialsPage.totalPages === 1) {
          return of([firstMaterialsPage]);
        }

        const materialsRequests = [];

        for (let page = 2; page <= firstMaterialsPage.totalPages; page++) {
          materialsRequests.push(this.getMaterials(shopId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstMaterialsPage), ...materialsRequests])
      }),

      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other materials are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: Material1, Material2 and Material3 and someone will add Material0 while we try get the second page material, Material2 will be duplicated. 
      map((materialsPages: PageResponse<Material>[]) => {
        const duplicateValidationMethod = (material1: Material, material2: Material) => {
          return material1.id === material2.id || material1.name === material2.name;
        }
        return this.extractItemsFromPages(materialsPages, duplicateValidationMethod)
      })
    );
  }

  getAllShops(): Observable<Shop[]> {
    const pageNumber = 1;

    // call getShops for first page to get the total pages number
    return this.getShops(pageNumber).pipe(
      mergeMap((firstShopPage) => {

        if (!firstShopPage || firstShopPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstShopPage.totalPages === 1) {
          return of([firstShopPage]);
        }

        const shopRequests = [];

        for (let page = 2; page <= firstShopPage.totalPages; page++) {
          shopRequests.push(this.getShops(page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstShopPage), ...shopRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other shops are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: Shop1, Shop2 and Shop3 and someone will add Shop0 while we try get the second page shop, shop 2 will be duplicated. 
      map((shopPages: PageResponse<Shop>[]) => {
        const duplicateValidation = (shop1: Shop, shop2: Shop) => {
          return shop1.id === shop2.id || shop1.name === shop2.name;
        }
        return this.extractItemsFromPages(shopPages, duplicateValidation)
      })
    );
  }

  getAllGauges(materialId: string): Observable<Gauge[]> {
    const pageNumber = 1;

    // call getGauges for first page to get the total pages number
    return this.getGauges(materialId, pageNumber).pipe(
      mergeMap((firstGaugePage) => {

        if (!firstGaugePage || firstGaugePage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstGaugePage.totalPages === 1) {
          return of([firstGaugePage]);
        }

        const gaugeRequests = [];

        for (let page = 2; page <= firstGaugePage.totalPages; page++) {
          gaugeRequests.push(this.getGauges(materialId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstGaugePage), ...gaugeRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other gauges are added, updated or deleted in the same time, that will influence the page items resulted
      //For example if we have pageSize=2 and 3 gauges with labels: 22, 24 and 26 and someone will add a gauge with label 18  while we try get the second page gauges, the gauge with label 24 will be duplicated. 
      map((gaugePages: PageResponse<Gauge>[]) => {

        const duplicateValidation = (gauge1: Gauge, gauge2: Gauge) => {
          return gauge1.id === gauge2.id || gauge1.label === gauge2.label;
        }
        return this.extractItemsFromPages(gaugePages, duplicateValidation)
      })
    );
  }

  getAllShopStandards(shopId: string): Observable<ShopStandard[]> {
    const pageNumber = 1;

    // call getShopStandards for first page to get the total pages number
    return this.getShopStandards(shopId, pageNumber).pipe(
      mergeMap((firstShopStandardPage) => {

        if (!firstShopStandardPage || firstShopStandardPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstShopStandardPage.totalPages === 1) {
          return of([firstShopStandardPage]);
        }

        const standardRequests = [];

        for (let page = 2; page <= firstShopStandardPage.totalPages; page++) {
          standardRequests.push(this.getShopStandards(shopId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstShopStandardPage), ...standardRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other shopstandards are added, updated or deleted in the same time, that will influence the page items resulted
      // For example if we have pageSize=2 and items: ShopStandard1, ShopStandard2 and ShopStandard3 and someone will add ShopStandard0 while we try get the second page ShopStandard, ShopStandard2 will be duplicated. 
      map((shopStandardPages: PageResponse<ShopStandard>[]) => {

        const duplicateValidation = (shopStandard1: ShopStandard, shopStandard2: ShopStandard) => {
          return shopStandard1.id === shopStandard2.id || shopStandard1.name === shopStandard2.name;
        }

        let shopStandards = this.extractItemsFromPages(shopStandardPages, duplicateValidation);

        return shopStandards;
      })
    );
  }

  getAllProjectStandards(shopId: string, projectId: string): Observable<ProjectStandardResponse[]> {
    const pageNumber = 1;

    // call getShopStandards for first page to get the total pages number
    return this.getProjectStandards(shopId, projectId, pageNumber).pipe(
      mergeMap((firstPage) => {

        if (!firstPage || firstPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstPage.totalPages === 1) {
          return of([firstPage]);
        }

        const requests = [];

        for (let page = 2; page <= firstPage.totalPages; page++) {
          requests.push(this.getProjectStandards(shopId, projectId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstPage), ...requests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other shopstandards are added, updated or deleted in the same time, that will influence the page items resulted
      // For example if we have pageSize=2 and items: ShopStandard1, ShopStandard2 and ShopStandard3 and someone will add ShopStandard0 while we try get the second page ShopStandard, ShopStandard2 will be duplicated. 
      map((pages: PageResponse<ProjectStandardResponse>[]) => {

        const duplicateValidation = (entity1: ProjectStandardResponse, entity2: ProjectStandardResponse) => {
          return entity1.id === entity2.id || entity1.name === entity2.name;
        }

        let allEntities = this.extractItemsFromPages(pages, duplicateValidation);

        return allEntities;
      })
    );
  }

  getAllPressureClasses(standardId: string): Observable<PressureClass[]> {
    const pageNumber = 1;

    // call entities for first page to get the total pages number
    return this.getPressureClasses(standardId, pageNumber).pipe(
      mergeMap((firstPage) => {

        if (!firstPage || firstPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstPage.totalPages === 1) {
          return of([firstPage]);
        }

        const requests = [];

        for (let page = 2; page <= firstPage.totalPages; page++) {
          requests.push(this.getPressureClasses(standardId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstPage), ...requests])
      }),
      // extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other entities are added, updated or deleted in the same time, that will influence the page items resulted
      // For example if we have pageSize=2 and items: entity1, entity2 and entity3 and someone will add entity0 while we try get the second page, entity2 will be duplicated. 
      map((pages: PageResponse<PressureClass>[]) => {

        const duplicateValidation = (entity1: PressureClass, entity2: PressureClass) => {
          return entity1.id === entity2.id || entity1.name === entity2.name;
        }

        let allEntities = this.extractItemsFromPages(pages, duplicateValidation);

        return allEntities;
      })
    );
  }

  getAllDimensions(pressureClassId: string): Observable<Dimension[]> {
    const pageNumber = 1;

    // call entities for first page to get the total pages number
    return this.getDimensions(pressureClassId, pageNumber).pipe(
      mergeMap((firstPage) => {

        if (!firstPage || firstPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstPage.totalPages === 1) {
          return of([firstPage]);
        }

        const requests = [];

        for (let page = 2; page <= firstPage.totalPages; page++) {
          requests.push(this.getDimensions(pressureClassId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstPage), ...requests])
      }),
      // extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other entities are added, updated or deleted in the same time, that will influence the page items resulted
      // For example if we have pageSize=2 and items: entity1, entity2 and entity3 and someone will add entity0 while we try get the second page, entity2 will be duplicated. 
      map((pages: PageResponse<Dimension>[]) => {

        const duplicateValidation = (entity1: Dimension, entity2: Dimension) => {
          return (entity1.id === entity2.id) || (entity1.longSideDimension === entity2.longSideDimension && entity1.shape === entity2.shape);
        }

        let allEntities = this.extractItemsFromPages(pages, duplicateValidation);

        return allEntities;
      })
    );
  }

  deleteStandard(standardId: string): Observable<string> {
    this.debugLogger('deleteStandard start', arguments);
    //return this.httpClient.delete<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    return of(standardId).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard deleted:', standard);
        return of(standard);
      })
    );
  }

  editDimension(dimensionId: string, request: UpdateDimensionRequest): Observable<Dimension> {
    this.debugLogger('editDimension start', arguments);
    //return this.httpClient.put<Dimension>(`${this.config.hvacShopDataURI}/dimensions/${dimensionId}`, request);

    const dimension: Dimension = {
      id: dimensionId,
      longSideDimension: request.longSideDimension,
      gaugeLabel: request.gaugeLabel,
      shape: Shape.Rectangular
    };

    return of(dimension).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension edited:', dimension);
        return of(dimension);
      })
    );
  }

  createPressureClass(request: CreatePressureClassRequest): Observable<PressureClass> {
    this.debugLogger('createPressureClass start', arguments);
    //return this.httpClient.post<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses`, request);

    const newPressureClass: PressureClass = {
      ...request,
      id: `New Pressure Class ${Math.floor((Math.random() * 1000) + 1)}`,
    };

    //Disable until the pressure class endpoint integration will be done
    // this.shopStandards.find(standard => standard.id === request.standardId).pressureClasses.push(
    //   // we need to remove the standardId because the tree breaks if there are duplicate ids
    //   {
    //     pressureClassId: newPressureClass.pressureClassId,
    //     name: newPressureClass.name,
    //   }
    // );

    return of(newPressureClass).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass added:', newPressureClass);
        return of(pressureClass);
      })
    );
  }

  deletePressureClass(pressureClassId: string): Observable<string> {
    this.debugLogger('deletePressureClass start', arguments);
    //return this.httpClient.delete<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`);

    return of(pressureClassId).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass deleted:', pressureClass);
        return of(pressureClass);
      })
    );
  }

  editPressureClass(pressureClassId: string, request: UpdatePressureClassRequest): Observable<PressureClass> {
    this.debugLogger('editPressureClass start', arguments);
    //return this.httpClient.put<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`, request);

    const pressureClass: PressureClass = {
      id: pressureClassId,
      name: request.name,
    }

    return of(pressureClass).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass edited:', pressureClass);
        return of(pressureClass);
      })
    );
  }

  deleteDimension(dimensionId: string): Observable<string> {
    this.debugLogger('deleteDimension start', arguments);
    //return this.httpClient.delete<Dimension>(`${this.config.hvacShopDataURI}/dimensions/${dimensionId}`);

    return of(dimensionId).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension deleted:', dimension);
        return of(dimension);
      })
    );
  }

  createDimension(request: CreateDimensionRequest): Observable<Dimension> {
    this.debugLogger('addDimension start', arguments);
    //return this.httpClient.post<Dimension>(`${this.config.hvacShopDataURI}/dimensions`, request);

    const newDimension: Dimension = {
      ...request,
      id: `New Dimension ${Math.floor((Math.random() * 1000) + 1)}`,
    };

    return of(newDimension).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension added:', dimension);
        return of(dimension);
      })
    );
  }

  importShopStandards(shopId: string, projectId: string, shopStandardsToImport: ShopStandard[], projectStandards: UiStandard[]): Observable<string[]> {
    return this.getAllShopStandards(shopId).pipe(switchMap((shopStandards) => {
      let postProjectsRequests = [];
      let successfullyImportedStandards = 0;
      let failedImportedStandards = 0;

      if(!projectId || !shopId ){
        return of([]);
      }

      if (shopStandardsToImport && shopStandardsToImport.length > 0)
        shopStandardsToImport.forEach(shopStandardToImport => {

          if (!shopStandards.find(shopS => shopStandardToImport.id === shopS.id)) {
            failedImportedStandards++;
          } else {
            successfullyImportedStandards++;
            let shopStandardName = shopStandardToImport.name;
            let index = 1;
            if (projectStandards.find(projectStandard => projectStandard.name === shopStandardToImport.name)) {
              while (projectStandards.find(projectStandard => projectStandard.name === `${shopStandardToImport.name} ${index}`)) {
                index++;
              }
              shopStandardName += " " + index.toString();
            }
            let body: CreateStandardRequest = {
              shopId: shopId,
              name: shopStandardName,
              projectId: projectId,
              standardId: shopStandardToImport.id
            }
            postProjectsRequests.push(this.postProjectStandard(body));
          }
          this.showCorrectToastMessage(failedImportedStandards, successfullyImportedStandards);
        });

      if (postProjectsRequests && postProjectsRequests.length > 0) {
        return forkJoin([...postProjectsRequests])
      }
      return of([]);

    }));
  }


  private showCorrectToastMessage(failedImportedStandards: number, successfullyImportedStandards: number) {
    if (failedImportedStandards === 0) {
      this.toastService.success(`${successfullyImportedStandards} standards successfully imported. 0 standards failed.`)
      return;
    }
    if (successfullyImportedStandards === 0) {
      this.toastService.error(`0 standards successfully imported. ${failedImportedStandards} standards failed.`)
      return;
    }
    this.toastService.warning(`${successfullyImportedStandards} standards successfully imported.  ${failedImportedStandards} standards failed.`)

  }

  private extractItemsFromPages<T extends Material | Shop | Gauge | ShopStandard | PressureClass | Dimension>(pageResponses: PageResponse<T>[], duplicateValidation: (item1: T, item2: T) => boolean): T[] {
    let itemsList: T[] = [];
    pageResponses.forEach((itemsPage: PageResponse<T>) => {
      if (itemsPage.items && itemsPage.itemCount > 0) {
        itemsPage.items.forEach((currentItem: T) => {
          let duplicateIndex = itemsList.findIndex(item =>
            duplicateValidation(item, currentItem))
          if (duplicateIndex != -1) {
            itemsList[duplicateIndex] = currentItem;
          } else {
            itemsList.push(currentItem);
          }
        })
      }
    });
    return itemsList;
  }


  private postProjectStandard(body: CreateStandardRequest): Observable<string> {
    return this.httpClient.post<CreateProjectStandardResponse>(this.config.shopDcsURI + this.projectStandarsControllerName, body).pipe(map(response => response.projectStandardId));
  }

  private postShopStandard(body: CreateStandardRequest): Observable<string> {
    return this.httpClient.post<CreateShopStandardResponse>(this.config.shopDcsURI + this.shopStandardsControllerName, body).pipe(map(response => response.shopStandardId));
  }

  private getGauges(materialId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Gauge>> {
    return this.httpClient.get<PageResponse<Gauge>>(this.config.shopDcsURI + `${this.gaugesControllerName}?materialId=${materialId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getShopStandards(shopId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<ShopStandard>> {
    return this.httpClient.get<PageResponse<ShopStandard>>(this.config.shopDcsURI + `${this.shopStandardsControllerName}?shopId=${shopId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getProjectStandards(shopId: string, projectId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<ShopStandard>> {
    return this.httpClient.get<PageResponse<ShopStandard>>(this.config.shopDcsURI + `${this.projectStandarsControllerName}?shopId=${shopId}&projectId=${projectId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getPressureClasses(standardId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<ShopStandard>> {
    return this.httpClient.get<PageResponse<PressureClass>>(this.config.shopDcsURI + `${this.pressureClassesControllerName}?standardId=${standardId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getDimensions(pressureClassId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Dimension>> {
    return this.httpClient.get<PageResponse<Dimension>>(this.config.shopDcsURI + `${this.dimensionsControllerName}?pressureClassId=${pressureClassId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getMaterials(shopId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Material>> {
    return this.httpClient.get<PageResponse<Material>>(this.config.shopDcsURI + `${this.materialsControllerName}?shopId=${shopId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getShops(pageNumber: number, pageSize: number = 100): Observable<PageResponse<Shop>> {
    return this.httpClient.get<PageResponse<Shop>>(this.config.shopDcsURI + `${this.shopsControllerName}?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  // adding this so that it can be deleted and all logging will fail, making cleanup easier
  private debugLogger(action: string, params?): void {
    // TODO remove logging
    if (typeof params !== 'object' && typeof params !== 'function') {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameter `, params);
    }
    else if (typeof params[Symbol.iterator] === 'function' && params.length > 1) {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameters `, { ...params });
    }
    else {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameter `, params);
    }
  }
}
