import { TestBed } from '@angular/core/testing';
import { BsComponentModalComponent, ModalAdapter, SnackbarService, UserAppSettingManager, ViewState } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of, throwError } from 'rxjs';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { WbsHierarchy, WbsItem, WbsType } from '../../../data/wbs-hierarchy-type-item';
import { TypeId } from '../../../data/TypeId';
import { EstimateDataSource, EstimateDataSourceParts } from '../../../data/EstimateDataSource';
import { EstimateChangeNotifier, EstimateDataAccess } from '../../../services/EstimateDataAccess';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { UnitServiceStub } from '@hcworkspace/ecui/shared/units/data-access-testing';
import { WbsTypeClients, WbsHierarchy as WbsHierarchyForService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemsClipboard } from './estimateitems-clipboard';

describe('EstimateItemsClipboard', () => {
    let subject: EstimateItemsClipboard;
    let translation: TranslocoService;
    let viewState: ViewState;
    let estimateViewRecManager: EstimateViewRecManager;
    let modalAdapters: ModalAdapter[];
    let undoRedoStack: UndoRedoStack;
    let snackbarService: SnackbarService;
    let userAppSettingManager: UserAppSettingManager

    const esSvc = <any> {
      update: (value) => of(value)
    };    
    const eiSvc = <any>{
        add: (dto: any) => of(dto),
        addEstimateItems: (value: string[]) => of([])
    };
    const totalSvc = <any>{
    };

    const ecNotifier = new EstimateChangeNotifier();

    const transition = <any>{
      loadNewWbsHierarchies(estimate: Estimate, wbsHierarchies: WbsHierarchyForService[], typeId: TypeId) { 
          // do the basics so our test expectations can be checked
          const estimateDataSourceParts = new EstimateDataSourceParts(); 
          estimateDataSourceParts.wbsHierarchies = wbsHierarchies;
          EstimateDataSource.connectEstimatePartsMongo(estimate, estimateDataSourceParts)
          for (const wbsHierachy of wbsHierarchies) {
            let wbsTypeBottom = estimate.wbsTypes.getById(wbsHierachy.wbsTypes.last().id);
            let wbsTypeCodeBottom = wbsTypeBottom.code;
            
            estimate.estimateItems.forEach(ei => {
                let wbsItem = ei.wbsItemsByCode[wbsTypeCodeBottom];
                if (!wbsItem) {
                    ei.assignWbsItemByWbsTypeCode(wbsTypeCodeBottom, wbsTypeBottom.unassignedWbsItem);
                }
            });
          }      
        },
    };    

    const wbsLoadSaveStub = <any>{
      updateWbsEstimateIntersects(item: any) { return of(true); },
      addOrUpdateWbsEstimateIntersects(item: any) { return of(item); },
      deleteWbsEstimateIntersects(id: string) { return of(true); },
      get wbsItemIntersectsUpdated$() {return of(undefined)},
      get wbsItemIntersectsUpdateFailed$() {return of(undefined)},
      get wbsItemIntersectsDeleted$() {return of(undefined)},
      get wbsItemIntersectsDeleteFailed$() {return of(undefined)},      
      batchAddWbsHierarchies(hiers: any[]) { return of(hiers); },
      batchAddWbsItems(dtos: any[]) { return of(dtos); },
      get wbsItemsCreateFailed$() {return of(undefined)},
      get wbsHierarchiesCreateFailed$() {return of(undefined)},
      get wbsItemsCreated$() {return of(undefined)},
      get wbsHierarchiesCreated$() {return of(undefined)},  
      clearCreatedWbsHierarchies() {},
      clearCreateWbsHierarchiesFailed() {},
      clearCreatedWbsItems() {},
      clearCreateWbsItemsFailed() {}
    };

    const userAppSettingManagerStub = <any>{
        getSettingByKeys(key1, key2) {
          return of(false);
        },
  
        setSettingByKeys(value, key1, key2) {},
    };

    // this adds to the estimate.estimateItems
    function createSimpleAssembly(estimate: Estimate) : EstimateItem[] {
      let eiAssemblyItems: EstimateItem[] = [];
      const eiAssy = new EstimateItemParentHeader(estimate, "assy1");

      eiAssy.order = 2;
      eiAssy.assemblyHeaderId = "ahid1";

      eiAssy.afterIdsLoaded();

      const eiAssyMember1 = new EstimateItem(estimate, 'assyMem1');
      eiAssyMember1.order = 3;
      eiAssyMember1.parentItemId = eiAssy.id;
      eiAssyMember1.assemblyHeaderId = eiAssy.assemblyHeaderId;
      eiAssyMember1.assemblyMemberId = "amem2";
      eiAssyMember1.afterIdsLoaded();

      const eiAssyMember2 = new EstimateItem(estimate, 'assyMem2');
      eiAssyMember2.order = 4;
      eiAssyMember2.parentItemId = eiAssy.id;
      eiAssyMember2.assemblyHeaderId = eiAssy.assemblyHeaderId;
      eiAssyMember2.assemblyMemberId = "amem2";
      eiAssyMember2.afterIdsLoaded();

      eiAssy.childItems = [eiAssyMember1, eiAssyMember2 ];

      const eiAssyFooter = new EstimateItemParentFooter(estimate, "assyFooter1");
      eiAssyFooter.order = 5;
      eiAssyFooter.assemblyHeaderId = eiAssy.assemblyHeaderId;
      eiAssyFooter.afterIdsLoaded();

      eiAssemblyItems.push(eiAssy);
      eiAssemblyItems.push(eiAssyMember1);
      eiAssemblyItems.push(eiAssyMember2);
      eiAssemblyItems.push(eiAssyFooter);

      estimate.estimateItems.add(eiAssy);
      estimate.estimateItems.add(eiAssyMember1);
      estimate.estimateItems.add(eiAssyMember2);
      estimate.estimateItems.add(eiAssyFooter);

      return eiAssemblyItems;
    }

    function createSimpleHierarchy(estimate: Estimate, nameAndCodeAndId: string, count = 1, estimateClientId = ""): WbsHierarchy {
      const hier = new WbsHierarchy(estimate, nameAndCodeAndId, nameAndCodeAndId, nameAndCodeAndId, [])

      hier.id = nameAndCodeAndId;

      hier.code = nameAndCodeAndId;
      hier.name = nameAndCodeAndId;
      hier.order = 0;
      hier.isOnline = true;
      hier.wbsTypes = [];

      hier.wbsTypeClient = WbsTypeClients.system;
      hier.clientId = "";
      if (estimateClientId) {
          hier.wbsTypeClient = WbsTypeClients.estimate;
          hier.clientId = estimateClientId;
      }

      let wbsTypeParent: WbsType = undefined;
      for (let index = 0; index < count; ++index) {
        let levelNameAndCodeAndId = nameAndCodeAndId + " Level " + (index+1);
        let wbsType = new WbsType(estimate, "", "", "");
        wbsType.order = index+1;
        wbsType.id = "id_" + levelNameAndCodeAndId;
        wbsType.name = levelNameAndCodeAndId;
        wbsType.code = hier.code + "#" + (index + 1);
        wbsType.isOnline = hier.isOnline;

        wbsType.wbsTypeClient = WbsTypeClients.system;
        if (estimateClientId) {
            wbsType.wbsTypeClient = WbsTypeClients.estimate;
            wbsType.clientId = estimateClientId;
        }

        if (wbsTypeParent) {
          wbsType.parentWbsType = wbsTypeParent;
          wbsType.parentWbsTypeId = wbsType.parentWbsType.id;
        }
        
        const wbsItem = new WbsItem(estimate, "", "", "");
        wbsItem.id = "id_wbsItem " + levelNameAndCodeAndId;
        wbsItem.code = "code wbsitem " + levelNameAndCodeAndId;
        wbsItem.name = "name wbsitem " + levelNameAndCodeAndId;
        wbsItem.wbsType = wbsType;
        if (wbsTypeParent && wbsTypeParent.wbsItems[0]) {
          wbsItem.parentWbsItem = wbsTypeParent.wbsItems[0];
        }
          
        estimate.wbsItems.add(wbsItem);
        wbsType.wbsItems.add(wbsItem);

        wbsType.wbsHierarchy = hier;
        hier.wbsTypes.push(wbsType);

        estimate.wbsTypes.add(wbsType);

        wbsTypeParent = wbsType;
      }
        
      estimate.wbsHierarchies.add(hier);

      return hier;
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              TranslocoLocaleModule
            ],
            providers: [
                { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
                UnitServiceStub.provide(),                
            ]             
        }).compileComponents();
    });

    beforeEach(() => {
        viewState = new ViewState();

        let estimate = new Estimate("0", "est");
        estimateViewRecManager = new EstimateViewRecManager(viewState, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
        estimateViewRecManager.viewRecParent = estimate;
        estimateViewRecManager.estimate = estimate;
        viewState.viewRecManager = estimateViewRecManager;

        modalAdapters = [
          new ModalAdapter(ModalAdapterIds.SimpleModal, new BsComponentModalComponent())
        ];

        undoRedoStack = new UndoRedoStack();
        snackbarService = TestBed.inject(SnackbarService);
        translation = TestBed.inject(TranslocoService);
        userAppSettingManager = TestBed.inject(UserAppSettingManager);
        subject = new EstimateItemsClipboard(wbsLoadSaveStub, transition, viewState, undoRedoStack, translation, snackbarService, modalAdapters);
    });
    
    describe('execute Clipboard Paste between estimates', () => {
      let estimateSource: Estimate;
      let estimateDest: Estimate;
      let eiToPaste: EstimateItem;
      let existingDestEstimateItem: EstimateItem;

      beforeEach(() => {
        estimateSource = new Estimate("1", "EstSource");
        estimateDest = new Estimate("2", "EstDest");
  
        existingDestEstimateItem = new EstimateItem(estimateDest, 'eidest1');
        estimateDest.estimateItems.add(existingDestEstimateItem);

        eiToPaste = new EstimateItem(estimateSource, '1');

        estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(estimateDest, esSvc, eiSvc, totalSvc, wbsLoadSaveStub, ecNotifier);
        estimateViewRecManager.viewRecParent = estimateDest;
        estimateViewRecManager.estimate = estimateDest;
      });

      it('execute Clipboard Paste between estimates - should deal with no est-specific WBSes', () => {
        expect(estimateDest.estimateItems.length).toBe(1);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            

        // ACT!
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);

        expect(estimateDest.estimateItems.length).toBe(2);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            
      });

      it('should deal with two est-specific WBSes in source but *not* dest', async () => {
        const wbsHier_1level = createSimpleHierarchy(estimateSource, "testMerge1", 1, estimateSource.id);
        const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());
        
        const wbsHier_2level = createSimpleHierarchy(estimateSource, "testMerge2", 2, estimateSource.id);
        const bottomWbsType21 = wbsHier_2level.wbsTypes[0];
        const bottomWbsType22 = wbsHier_2level.wbsTypes[1];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType21.code, bottomWbsType21.wbsItems.last());
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType22.code, bottomWbsType22.wbsItems.last());
  
        // check initial state of dest estimate
        expect(estimateDest.estimateItems.length).toBe(1);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);
  
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType1.code]).toBeUndefined();
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType21.code]).toBeUndefined();
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType22.code]).toBeUndefined();

        // ACT!
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);
        
        expect(estimateDest.estimateItems.length).toBe(2);
        expect(estimateDest.wbsTypes.length).toBe(3);
        expect(estimateDest.wbsItems.length).toBe(6);      

        // make sure we have initialized the unassigned item refs
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType1.code].isUnassignedWbsItem).toBeTrue();
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType21.code].isUnassignedWbsItem).toBeTrue();
        expect(existingDestEstimateItem.wbsItemsByCode[bottomWbsType22.code].isUnassignedWbsItem).toBeTrue();

        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_1level.wbsTypes[0].code)).toBeTruthy();
        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[0].code)).toBeTruthy();
        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[1].code)).toBeTruthy();
  
        let item = estimateDest.estimateItems.last();
        let wbsItem = item.wbsItemsByCode[bottomWbsType1.code];
        expect(wbsItem).toBeTruthy();
        // is wbs item 1 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType1.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
        expect(wbsItem).toBeTruthy();
        // is wbs item 21 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
        expect(wbsItem).toBeTruthy();
        // is wbs item 21 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType22.code];
        expect(wbsItem).toBeTruthy();
        // is wbs item 22 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType22.wbsItems.last().code);
      });

      it('should deal with two est-specific WBSes, one of which is already in the dest', () => {
        const wbsHier_1level = createSimpleHierarchy(estimateSource, "testMerge1", 1, estimateSource.id);
        const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());
        
        const wbsHier_2level = createSimpleHierarchy(estimateSource, "testMerge2", 2, estimateSource.id);
        const bottomWbsType21 = wbsHier_2level.wbsTypes[0];
        const bottomWbsType22 = wbsHier_2level.wbsTypes[1];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType21.code, bottomWbsType21.wbsItems.last());
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType22.code, bottomWbsType22.wbsItems.last());
  
        const wbsHier_1levelDest = createSimpleHierarchy(estimateDest, "testMerge1", 1, estimateDest.id);
  
        expect(estimateDest.estimateItems.length).toBe(1);
        expect(estimateDest.wbsTypes.length).toBe(1);
        expect(estimateDest.wbsItems.length).toBe(1);
  
        // ACT!
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);
        
        // item added?
        expect(estimateDest.estimateItems.length).toBe(2);
  
        expect(estimateDest.wbsTypes.length).toBe(3);
        expect(estimateDest.wbsItems.length).toBe(5);    
  
        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_1level.wbsTypes[0].code)).toBeTruthy();
        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[0].code)).toBeTruthy();
        expect(estimateDest.wbsTypes.find((wt) => wt.code === wbsHier_2level.wbsTypes[1].code)).toBeTruthy();
  
        let item = estimateDest.estimateItems.last();
        let wbsItem = item.wbsItemsByCode[bottomWbsType1.code];
        expect(wbsItem).toBeTruthy();
        // wbs item 1 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType1.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
        expect(wbsItem).toBeTruthy();
        // wbs item 2 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType21.code];
        expect(wbsItem).toBeTruthy();
        expect(wbsItem.code).toBe(bottomWbsType21.wbsItems.last().code);
        wbsItem = item.wbsItemsByCode[bottomWbsType22.code];
        expect(wbsItem).toBeTruthy();
        // wbs item 2 correctly assigned?
        expect(wbsItem.code).toBe(bottomWbsType22.wbsItems.last().code);
      });
  
      it('should deal with mis-aligned est-specific WBSes', () => {
        const wbsHier_1level = createSimpleHierarchy(estimateSource, "testMerge1", 1, estimateSource.id);
        const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());
  
        // misaligned (2 level instead of 1 level)
        const wbsHier_2levelDest = createSimpleHierarchy(estimateDest, "testMerge1", 2, estimateDest.id);
  
        const simpleModal = modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);
        const spyOnModal = spyOn(simpleModal, 'show');
  
        expect(estimateDest.estimateItems.length).toBe(1);
        
        expect(estimateDest.wbsTypes.length).toBe(2); // already there
        expect(estimateDest.wbsItems.length).toBe(2); // already there
  
        // ACT
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);
        
        // item added?
        expect(estimateDest.estimateItems.length).toBe(2);
  
        expect(estimateDest.wbsTypes.length).toBe(2); // no change
        expect(estimateDest.wbsItems.length).toBe(2); // no change
      });      

      it('should deal service failure on batchAddWbsHierarchies', async () => {
        const wbsHier_1level = createSimpleHierarchy(estimateSource, "testMerge1", 1, estimateSource.id);
        const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

        const spyOnbatchAddWbsHierarchies = spyOn(wbsLoadSaveStub, 'batchAddWbsHierarchies').and.returnValue(throwError(() => new Error('error')) as any);        
        const spyOnbatchAddWbsItems = spyOn(wbsLoadSaveStub, 'batchAddWbsItems').and.callThrough();
        const spyOnSnackBar = spyOn(subject, 'showSnackbarHttpError').and.callThrough();        

        // ACT
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);

        expect(spyOnbatchAddWbsHierarchies).toHaveBeenCalled();
        expect(spyOnbatchAddWbsItems).not.toHaveBeenCalled();
        expect(spyOnSnackBar).toHaveBeenCalled();
      });

      it('should deal service failure on batchAddWbsItems', async () => {
        const wbsHier_1level = createSimpleHierarchy(estimateSource, "testMerge1", 1, estimateSource.id);
        const bottomWbsType1 = wbsHier_1level.wbsTypes[0];
        eiToPaste.assignWbsItemByWbsTypeCode(bottomWbsType1.code, bottomWbsType1.wbsItems.last());

        const spyOnbatchAddWbsItems = spyOn(wbsLoadSaveStub, 'batchAddWbsItems').and.returnValue(throwError(() => new Error('error')) as any);        
        const spyOnSnackBar = spyOn(subject, 'showSnackbarHttpError').and.callThrough();        

        // ACT
        subject.pasteEstimateItems(estimateDest, estimateSource, [eiToPaste], false);

        expect(spyOnbatchAddWbsItems).toHaveBeenCalled();        
        expect(spyOnSnackBar).toHaveBeenCalled();
      });

      it('should paste assemblies', async () => {
        let eiAssemblyItemsToPaste = createSimpleAssembly(estimateSource);

        expect(estimateDest.estimateItems.length).toBe(1);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            

        // ACT
        subject.pasteEstimateItems(estimateDest, estimateSource, eiAssemblyItemsToPaste, false);

        expect(estimateDest.estimateItems.length).toBe(6);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            
      });

      it('should paste assemblmembers without header and thus disconnect', async () => {
        let eiAssemblyItemsToPaste = createSimpleAssembly(estimateSource);

        expect(estimateDest.estimateItems.length).toBe(1);
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            

        // ACT
        subject.pasteEstimateItems(estimateDest, estimateSource, [ eiAssemblyItemsToPaste[1], eiAssemblyItemsToPaste[2]  ], false);

        const allItems = estimateDest.estimateItems.getAll();

        expect(allItems.length).toBe(3);
        expect(allItems.some((item) => item.isAssemblyMember)).toBe(false);// disconnected
        expect(estimateDest.wbsTypes.length).toBe(0);
        expect(estimateDest.wbsItems.length).toBe(0);            
      });

      afterAll(() => {
        TestBed.resetTestingModule();
      });      
    });

  });
