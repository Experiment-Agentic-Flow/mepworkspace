import { TestBed } from '@angular/core/testing';
import { CombineLikeItemsCommand } from './combine-like-items-command';
import { CommandState, UserAppSettingManager, ViewState } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { EstimateItem } from '../../../data/estimate-item';
import { Estimate } from '../../../data/estimate';

describe(CombineLikeItemsCommand.name, () => {
  let viewState: ViewState;
  let subject: CombineLikeItemsCommand;
  let userAppSettingManager: UserAppSettingManager;

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key1: any, key2: any) {
      return of(false);
    },
    setSettingByKeys(value: any, key1: any, key2: any) {},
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

    userAppSettingManager = TestBed.inject(UserAppSettingManager);
    viewState = new ViewState();
    subject = new CombineLikeItemsCommand(viewState, userAppSettingManager);
  });

  describe('constructor', () => {
    it('should initialize combineLikeItemsIsEnabled to false when setting returns false', () => {
      expect(subject.viewState.combineLikeItemsIsEnabled).toBe(false);
    });

    it('should initialize combineLikeItemsIsEnabled to true when setting returns true', () => {
      jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of(true));
      const freshViewState = new ViewState();
      const freshSubject = new CombineLikeItemsCommand(freshViewState, userAppSettingManager);
      expect(freshSubject.viewState.combineLikeItemsIsEnabled).toBe(true);
    });
  });

  describe('queryCommand', () => {
    it('should return true and mark state as enabled and checked when viewRecTypeId is EstimateItem', () => {
      const state = new CommandState(false);
      viewState.viewRecTypeId = EstimateItem.typeId;
      viewState.combineLikeItemsIsEnabled = true;

      const result = subject.queryCommand(state);

      expect(result).toBe(true);
      expect(state.isDisabled).toBe(false);
      expect(state.isChecked).toBe(true);
    });

    it('should return false and mark state as disabled when viewRecTypeId is not EstimateItem', () => {
      const state = new CommandState(false);
      viewState.viewRecTypeId = Estimate.typeId;
      viewState.combineLikeItemsIsEnabled = false;

      const result = subject.queryCommand(state);

      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(state.isChecked).toBe(false);
    });

    it('should return false without errors when state is undefined', () => {
      viewState.viewRecTypeId = Estimate.typeId;

      expect(subject.queryCommand(undefined as any)).toBe(false);
    });
  });

  describe('executeCommand', () => {
    it('should return false and not change state when viewRecTypeId is not EstimateItem', () => {
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');
      viewState.viewRecTypeId = Estimate.typeId;
      viewState.combineLikeItemsIsEnabled = false;

      const result = subject.executeCommand();

      expect(result).toBe(false);
      expect(viewState.combineLikeItemsIsEnabled).toBe(false);
      expect(userAppSettingManager.setSettingByKeys).not.toHaveBeenCalled();
    });

    it('should toggle combineLikeItemsIsEnabled to true and persist setting when initially false', () => {
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');
      jest.spyOn(viewState, 'combineLikeItemsInfoChanged');
      viewState.viewRecTypeId = EstimateItem.typeId;
      viewState.combineLikeItemsIsEnabled = false;

      const result = subject.executeCommand();

      expect(result).toBe(true);
      expect(viewState.combineLikeItemsIsEnabled).toBe(true);
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalledWith(true, 'views', 'combineLikeItems');
      expect(viewState.combineLikeItemsInfoChanged).toHaveBeenCalledTimes(1);
    });

    it('should toggle combineLikeItemsIsEnabled to false and persist setting when initially true', () => {
      jest.spyOn(userAppSettingManager, 'setSettingByKeys');
      jest.spyOn(viewState, 'combineLikeItemsInfoChanged');
      viewState.viewRecTypeId = EstimateItem.typeId;
      viewState.combineLikeItemsIsEnabled = true;

      const result = subject.executeCommand();

      expect(result).toBe(true);
      expect(viewState.combineLikeItemsIsEnabled).toBe(false);
      expect(userAppSettingManager.setSettingByKeys).toHaveBeenCalledWith(false, 'views', 'combineLikeItems');
      expect(viewState.combineLikeItemsInfoChanged).toHaveBeenCalledTimes(1);
    });
  });
});
