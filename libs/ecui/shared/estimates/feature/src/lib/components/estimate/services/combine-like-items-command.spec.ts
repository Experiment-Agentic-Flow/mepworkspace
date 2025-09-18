import { TestBed } from '@angular/core/testing';
import { CombineLikeItemsCommand } from './combine-like-items-command';
import { CommandState, UserAppSettingManager, ViewState } from '@hcworkspace/ecui/ui-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { EstimateItem } from '../../../data/EstimateItem';
import { Estimate } from '../../../data/Estimate';
import { CostType } from '../../../data/CostType';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';

describe(CombineLikeItemsCommand.name, () => {
    let viewState = new ViewState();
    let subject: CombineLikeItemsCommand;
    let translation: TranslocoService;
    let userAppSettingManager: UserAppSettingManager;

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key1, key2) {
        return of(false);
      },

      setSettingByKeys(value, key1, key2) {},
    };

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
        ] 
      }).compileComponents();
    });

    beforeEach(() => {
      translation = TestBed.inject(TranslocoService);
      userAppSettingManager = TestBed.inject(UserAppSettingManager);
      subject = new CombineLikeItemsCommand(viewState, userAppSettingManager);
    });    

    it ('should initialize', () => {
      expect(subject.combineLikeItemIsEnabled).toBe(false);
    });    

    it('should query', () => {
      const state = new CommandState(false);
      viewState.viewRecTypeId = EstimateItem.typeId;
      expect(subject.queryCommand(state)).toBe(true);

      viewState.viewRecTypeId = Estimate.typeId;
      expect(subject.queryCommand(state)).toBe(false);
    });

    it('should execute', () => {
      const spySettings = spyOn(subject.userAppSettingManager, "setSettingByKeys");

      viewState.viewRecTypeId = Estimate.typeId;
      expect(subject.viewState.combineLikeItemsInfo).toBeUndefined();
      // try to turn on but will fail because of wrong viewRecTypeId
      expect(subject.executeCommand()).toBe(false);

      viewState.viewRecTypeId = EstimateItem.typeId;
      expect(subject.viewState.combineLikeItemsInfo).toBeUndefined();
      
      // turn on
      subject.executeCommand();
      expect(subject.viewState.combineLikeItemsInfo).toBeDefined();
      expect(spySettings).toHaveBeenCalledWith(true, "views", "combineLikeItems");

      expect(subject.viewState.combineLikeItemsInfo).toBeDefined();
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos.length).toBe(2);
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos[0].fieldName).toBe("description");
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos[1].fieldName).toBe("takeoffUnit");
      expect(subject.viewState.combineLikeItemsInfo.prefixTemplate).toBe("[2x]");

      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("keyQuantityType"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("code"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("partNumber"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("priceCode"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("imageName"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("formulaId"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("formulaId"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("costItemsByCode.Labor.code"));
      expect(subject.viewState.combineLikeItemsInfo.copyIfIdenticalFieldNames.includes("costItemsByCode.Equipment.code"));

      // turn off
      subject.executeCommand();
      expect(spySettings).toHaveBeenCalledWith(false, "views", "combineLikeItems");
      expect(subject.viewState.combineLikeItemsInfo).toBeUndefined();

      // turn on but with a material cost type defined
      let estimate = new Estimate("1", "1");
      let costTypeMaterial = new CostType(estimate, "mat", "Material", "Material");

      costTypeMaterial.costCategory = CostCategory.Material;
      estimate.costTypes.add(costTypeMaterial);
      let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, undefined);
      estimateViewRecManager.viewRecParent = estimate;
      estimateViewRecManager.estimate = estimate;
      subject.viewState.viewRecManager = estimateViewRecManager;
      
      subject.executeCommand();
      expect(subject.viewState.combineLikeItemsInfo).toBeDefined();
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos.length).toBe(3);
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos[0].fieldName).toBe("description");
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos[1].fieldName).toBe("takeoffUnit");
      expect(subject.viewState.combineLikeItemsInfo.fieldInfos[2].fieldName).toBe("costItemsByCode.Material.unit");
    });        
});
