import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { Annotation, AnnotationSettingsInfo, AnnotationSettingsTabType} from '../../../models/annotation-settings';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { ANNOTATION_SETTINGS_TOKEN, IAnnotationSettingsInterface } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-interface";
import { GlobalConstants } from "../../../constants/global-constants";
import { of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { QueryList } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab/annotation-settings-tab.component';
import { AnnotationSettingsReturnCodes } from '../../../models/annotation-settings-codes';

describe('AnnotationSettingsComponent', () => {
  let component: AnnotationSettingsComponent;
  let fixture: ComponentFixture<AnnotationSettingsComponent>;
  let child: AnnotationSettingsTabComponent;

  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }

  const itemsFromXml : Annotation[] = [
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
      annotationID: '1',
      active: 'true',
      option: 'test',
      location: 'test',
      xOffset: '1',
      yOffset: '1',
      tagPath: 'test',
      showLeader: 'true',
      horizontal: 'true',
      showBorder: 'true',
      fittingTagPath: 'test',
      ignoreLength: '10'
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.SPOOL_ANNOTATION_NAME,
      annotationID: '1',
      active: 'true',
      option: 'test',
      location: 'test',
      xOffset: '1',
      yOffset: '1',
      tagPath: 'test',
      showLeader: 'true',
      horizontal: 'true',
      showBorder: 'true',
      fittingTagPath: 'test',
      ignoreLength: '10'
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.SIZE_ANNOTATION_NAME,
      annotationID: '1',
      active: 'true',
      option: 'test',
      location: 'test',
      xOffset: '1',
      yOffset: '1',
      tagPath: 'test',
      showLeader: 'true',
      horizontal: 'true',
      showBorder: 'true',
      fittingTagPath: 'test',
      ignoreLength: '10'
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.ELEVATION_ANNOTATION_NAME,
      annotationID: '1',
      active: 'true',
      option: 'test',
      location: 'test',
      xOffset: '1',
      yOffset: '1',
      tagPath: 'test',
      showLeader: 'true',
      horizontal: 'true',
      showBorder: 'true',
      fittingTagPath: 'test',
      ignoreLength: '10'
    }
  ];

  const mockAnnotationSettingsFacade = {
    getAnnotationSettings: jest.fn().mockReturnValue(of(new AnnotationSettingsInfo())),
    getDisplayUnits: jest.fn(),
    updateStorage: jest.fn(),
    getTagDataFromLocalStorageByTagName: jest.fn(),
    saveAnnotationSettings: jest.fn(),
    getActivePropertyByTagName: jest.fn(),
    isCurrentSelectionValid: jest.fn().mockReturnValue(of(true)),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getConduitDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getDuctDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getPipeDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getDisplayUnitsFromStore: jest.fn().mockReturnValue(of('')),
    getOccurrencePropertyByName: jest.fn(),
    getPropertiesPropertyByName: jest.fn(),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(),
    setPlacementValueToStorage: jest.fn(),
    setOffsetValueToStorage: jest.fn(),
    setOccurrenceValueToStorage: jest.fn(),
    setPropertiesValueToStorage: jest.fn(),
    setIgnoreStraightsValueToStorage: jest.fn(),
    setTagPathValueToStorage: jest.fn(),
    setFittingTagPathValueToStorage: jest.fn(),
    getTagLocationPath: jest.fn().mockReturnValue(of('')),
    getCurrentSelectionResult: jest.fn().mockReturnValue(of({})),
    applyData: jest.fn(),
    getConduitSettingsDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getTagsStateFromStorageByTabName: jest.fn().mockReturnValue({}),
    loadImageByTabAndState: jest.fn()
  }

  const mockAnnotationSettings = {
    reload: jest.fn(),
    selectedTab: jest.fn().mockReturnValue(0),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationSettingsComponent],
      imports: [SysQueSharedUiModule, FormsModule],
      providers: [
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade },
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade },
        { provide: ANNOTATION_SETTINGS_TOKEN, useValue: mockAnnotationSettings }]
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsComponent);
    component = fixture.componentInstance;
    component.data = new AnnotationSettingsInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call showWindow', () => {
    component.ngOnInit();
    expect(mockToolbeltFacade.showWindow).toHaveBeenCalled();
  });

  it('should buttonName be apply to selection', () => {
    component.currentSelectionResult = { validForCableTray: true, validForConduit: false };
    component.ngOnInit();
    expect(component.buttonName).toBe(component.data.applyToSelectionButtonName);
  });

  it('should buttonName be save', () => {
    component.currentSelectionResult = { validForCableTray: false, validForConduit: true };
    component.ngOnInit();
    expect(component.buttonName).toBe(component.data.saveButtonName);
  });

  it('should get data from xml', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getAnnotationSettings).toHaveBeenCalled();
  });

  it('should update storage', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
  });

  it('should handleValidationResult corectly for apply to selection', () => {
    component.handleValidationResult(true);
    expect(component.buttonName).toBe(component.data.applyToSelectionButtonName);
  });

  it('should handleValidationResult corectly for save', () => {
    component.handleValidationResult(false);
    expect(component.buttonName).toBe(component.data.saveButtonName);
  });

  it('should show alert', () => {
    component.showAlert('This is a warning message', 'warning');
    expect(component.warningMessage).toBe('This is a warning message');
  });

  it('should show alert', () => {
    component.showAlert('This is a warning message', 'warning');
    expect(component.alertType).toBe('warning');
  });

  it('should hide alert', () => {
    component.hideAlert();
    expect(component.warningMessage).toBe('');
  });

  it('should apply', () => {
    component.currentSelectionResult = { validForCableTray: true, validForConduit: false };
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.CableTray;
    component.childComponents = new QueryList<IAnnotationSettingsInterface>();
    component.childComponents.reset([child]);
    component.apply();
    expect(mockAnnotationSettingsFacade.saveAnnotationSettings).toHaveBeenCalled();
    expect(mockAnnotationSettingsFacade.applyData).toHaveBeenCalled();
  });

  it('should apply', () => {
    component.currentSelectionResult = { validForCableTray: false, validForConduit: true };
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.Conduit;
    component.childComponents = new QueryList<IAnnotationSettingsInterface>();
    component.childComponents.reset([child]);
    component.apply();
    expect(mockAnnotationSettingsFacade.saveAnnotationSettings).toHaveBeenCalled();
    expect(mockAnnotationSettingsFacade.applyData).toHaveBeenCalled();
  });

  it('should handleStorageEvent correctly for emplty value', () => {
    const event = new StorageEvent('storage', { key: 'applyDataResponse', newValue: '' });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('');
  });

  it('should handleStorageEvent correctly for Success result', () => {
    const event = new StorageEvent('storage', { key: 'applyDataResponse', newValue: JSON.stringify(AnnotationSettingsReturnCodes.Success) });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual(GlobalConstants.APPLY_DATA_SUCCESS);
  });

  it('should handleStorageEvent correctly for NoSelection result', () => {
    const event = new StorageEvent('storage', { key: 'applyDataResponse', newValue: JSON.stringify(AnnotationSettingsReturnCodes.NoSelection) });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual(GlobalConstants.PLEASE_SELECT_ONE_ELEMENT);
  });

  it('should handleStorageEvent correctly for UnlockedView result', () => {
    const event = new StorageEvent('storage', { key: 'applyDataResponse', newValue: JSON.stringify(AnnotationSettingsReturnCodes.UnlockedView) });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual(GlobalConstants.VIEW_3D_UNLOCKED);
  });

  it('should handleStorageEvent correctly for IncorrectFamilyTag result', () => {
    const event = new StorageEvent('storage', { key: 'applyDataResponse', newValue: JSON.stringify(AnnotationSettingsReturnCodes.IncorrectFamilyTag) });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual(GlobalConstants.SELECTED_TAG_WRONG_CATEGORY);
  });

  it('should discard', () => {
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.CableTray;
    const childrenComponents = new QueryList<IAnnotationSettingsInterface>();
    childrenComponents.reset([child]);
    const reloadSpy = jest.spyOn(child, 'reload');
    component.childComponents = childrenComponents;
    component.discard();
    expect(reloadSpy).toBeCalledTimes(1);
  });

  it('should call ngOnDestroy', () => {
    jest.spyOn(component.dataFromXmlSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(component.dataFromXmlSubscription.unsubscribe).toHaveBeenCalled();
  });

  it('should emit the close event and set the visible property to false', () => {
    jest.spyOn(component.close, 'emit');
    component.visible = true;
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

});
