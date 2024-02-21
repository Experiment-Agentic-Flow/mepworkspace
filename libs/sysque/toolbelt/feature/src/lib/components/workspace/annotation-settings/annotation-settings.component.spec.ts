import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { AnnotationSettingsInfo} from '../../../models/annotation-settings';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab/annotation-settings-tab.component';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from "../../../constants/global-constants";
import { of } from 'rxjs';
import { Guid } from 'guid-typescript';

describe('AnnotationSettingsComponent', () => {
  let component: AnnotationSettingsComponent;
  let fixture: ComponentFixture<AnnotationSettingsComponent>;

  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }

  const mockAnnotationSettingsFacade = {
    getAnnotationSettings: jest.fn().mockReturnValue(of(new AnnotationSettingsInfo())),
    getDisplayUnits: jest.fn(),
    updateStorage: jest.fn(),
    getTagDataFromLocalStorageByTagName: jest.fn(),
    saveAnnotationSettings: jest.fn(),
    getActivePropertyByTagName: jest.fn(),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(of([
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
    ])),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationSettingsComponent, AnnotationSettingsTabComponent],
      imports: [SysQueSharedUiModule, FormsModule],
      providers: [
        { provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade },
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade }]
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

  it('should get data from xml', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getAnnotationSettings).toHaveBeenCalled();
  });

  it('should update storage', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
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
    component.apply();
    expect(component.isApplyButtonDisabled).toBe(false);
  });

  it('should discard', () => {
    component.discard();
    expect(component.isDiscardButtonDisabled).toBe(false);
  });

  it('should call ngOnDestroy', () => {
    jest.spyOn(component.annotationSettingsSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(component.annotationSettingsSubscription.unsubscribe).toHaveBeenCalled();
  });

  it('should emit the close event and set the visible property to false', () => {
    jest.spyOn(component.close, 'emit');
    component.visible = true;
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

});
