import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab.component';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { SysQueSharedUiModule } from '../../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { Guid } from 'guid-typescript';
import { GlobalConstants } from "../../../../constants/global-constants";
import { of } from 'rxjs';
import { Annotation, CurrentSelectionResult } from '../../../../models/annotation-settings';

describe('AnnotationSettingsTabComponent', () => {
  let component: AnnotationSettingsTabComponent;
  let fixture: ComponentFixture<AnnotationSettingsTabComponent>;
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

  const result = new CurrentSelectionResult();
  result.validForCableTray = true;
  result.validForConduit = false;

  const mockAnnotationSettingsFacade = {  
    getCurrentSelectionResult: jest.fn().mockReturnValue(of(result)),
    getTagDataFromLocalStorageByTagName: jest.fn(),
    getActivePropertyByTagName: jest.fn(),
    updateStorage: jest.fn(),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getConduitSettingsDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn().mockReturnValue(of(itemsFromXml)),
    getOccurrencePropertyByName: jest.fn(),
    getPropertiesPropertyByName: jest.fn(),
    getTagLocationPath: jest.fn().mockReturnValue(of('test')),
    applyData: jest.fn(),
    isCurrentSelectionValid: jest.fn().mockReturnValue(of(result)),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(),
    setPlacementValueToStorage: jest.fn(),
    setOffsetValueToStorage: jest.fn(),
    setOccurrenceValueToStorage: jest.fn(),
    setPropertiesValueToStorage: jest.fn(),
    setIgnoreStraightsValueToStorage: jest.fn(),
    setTagPathValueToStorage: jest.fn(),
    setFittingTagPathValueToStorage: jest.fn(),
    loadImageByTabAndState: jest.fn(),
    getTagsStateFromStorageByTabName: jest.fn(),
    getDataToLoadByTabAndAnnonationName : jest.fn().mockReturnValue(itemsFromXml[0])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationSettingsTabComponent],
      imports: [SysQueSharedUiModule, FormsModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load data', () => {
    component.loadData();
    expect(component.content.length).toBeGreaterThan(0);
  });

  it('should call loadData on initialization', () => {
    const loadDataSpy = jest.spyOn(component, 'loadData');
    component.ngOnInit();
    expect(loadDataSpy).toHaveBeenCalled();
  });

  it('should call titleClick and emit validationResult for cable tray', () => {
    const validationResultSpy = jest.spyOn(component.validationResult, 'emit');
    component.titleClick({itemIndex: 0, itemData: {name: 'Cable Tray'}});
    expect(validationResultSpy).toHaveBeenCalled();
  });

  it('should call titleClick and emit validationResult for conduit settings', () => {
    const validationResultSpy = jest.spyOn(component.validationResult, 'emit');
    component.titleClick({itemIndex: 1, itemData: {name: 'Conduit Settings'}});
    expect(validationResultSpy).toHaveBeenCalled();
  });

  it('should call ngOnDestroy', () => {
    component.titleClick({itemIndex: 0, itemData: {name: 'Cable Tray'}});
    const unsubscribeSpy = jest.spyOn(component.validSelectionSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should reload', () => {
    const ngOnInitSpy = jest.spyOn(component, 'ngOnInit');
    component.reload();
    expect(ngOnInitSpy).toHaveBeenCalled();
  });

});
