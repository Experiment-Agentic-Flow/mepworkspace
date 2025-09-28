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
      expect(subject.viewState.combineLikeItemsIsEnabled).toBe(false);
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
      expect(subject.viewState.combineLikeItemsIsEnabled).toBeFalse();
      // try to turn on but will fail because of wrong viewRecTypeId
      expect(subject.executeCommand()).toBeFalse();

      viewState.viewRecTypeId = EstimateItem.typeId;
      expect(subject.viewState.combineLikeItemsIsEnabled).toBeFalse();
      
      // turn on
      subject.executeCommand();
      expect(spySettings).toHaveBeenCalledWith(true, "views", "combineLikeItems");
      expect(subject.viewState.combineLikeItemsIsEnabled).toBeTrue();

      // turn off
      subject.executeCommand();
      expect(spySettings).toHaveBeenCalledWith(false, "views", "combineLikeItems");
      expect(subject.viewState.combineLikeItemsIsEnabled).toBeFalse();
    });        
});
