import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { ExportDrawingsComponent } from './export-drawings.component';

describe('ExportDrawingsComponent', () => {
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let projectFilesFacade: ProjectFilesFacade;
  let toastService: MepToastService;
  let userSettingsApi: UserSettingsApi;

  // Track settings created for each key
  const settingsMap = new Map<string, ReturnType<typeof signal>>();

  beforeEach(async () => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      exportDrawings: jest.fn().mockReturnValue(Promise.resolve()),
      exportDrawingsAsFiles: jest.fn().mockReturnValue(Promise.resolve([new File([], 'test.pdf')])),
    });

    projectFilesFacade = MockService(ProjectFilesFacade, {
      getOrCreateFolder: jest.fn().mockReturnValue(Promise.resolve('test-folder-id')),
      uploadFileToConnect: jest
        .fn()
        .mockReturnValue(Promise.resolve({ connectFileIdPromise: Promise.resolve('test-file-id') })),
    });

    toastService = MockService(MepToastService, {
      error: jest.fn(),
    });

    settingsMap.clear();
    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: <T>(key: string, defaultValue: T) => {
        if (!settingsMap.has(key)) {
          settingsMap.set(key, signal(defaultValue));
        }
        return settingsMap.get(key)! as ReturnType<typeof signal<T>>;
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        ExportDrawingsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxPopupModule),
        MockModule(FormsModule),
        MockModule(SharedUserInterfaceMepSpinnerModule),
      ],
      providers: [
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: MepToastService, useValue: toastService },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  let component: ExportDrawingsComponent;
  let fixture: ComponentFixture<ExportDrawingsComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { drawings: Drawing[]; mode?: 'download' | 'publishToConnect' }) {
    fixture = TestBed.createComponent(ExportDrawingsComponent);
    fixture.componentRef.setInput('drawings', inputs.drawings);
    if (inputs.mode) {
      fixture.componentRef.setInput('mode', inputs.mode);
    }
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('onPopupHidden', () => {
    it('should emit done output if not in progress', () => {
      // arrange
      createComponent({ drawings: [] });
      jest.spyOn(component.done, 'emit');

      // act
      component.onPopupHidden();

      // assert
      expect(component.done.emit).toHaveBeenCalled();
    });

    it('should not emit done output if in progress', () => {
      // arrange
      createComponent({ drawings: [] });
      jest.spyOn(component.done, 'emit');
      component.download(); // in progress

      // act
      component.onPopupHidden();

      // assert
      expect(component.done.emit).not.toHaveBeenCalled();
    });
  });

  describe('download', () => {
    it('should download digital drawings, track progress, and emit done output', async () => {
      // arrange
      createComponent({
        drawings: [
          { id: 'digital1', isDigitalDrawing: true },
          { id: 'physical1', isDigitalDrawing: false },
          { id: 'digital2', isDigitalDrawing: true },
        ] as Drawing[],
      });
      jest.spyOn(component.done, 'emit');

      // act
      const pDownload = component.download();

      // assert
      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['digital1', 'digital2'], {
        includeVerticalLengths: true,
        includeHorizontalLengths: true,
        includeLegend: true,
      });

      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
      expect(component.inProgress()).toBeTrue();
      expect(component.done.emit).not.toHaveBeenCalled();

      await pDownload;

      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
      expect(component.inProgress()).toBeFalse();
      expect(component.done.emit).toHaveBeenCalled();
    });

    it('should log errors, and still emit done output', async () => {
      // arrange
      createComponent({
        drawings: [{ id: 'digital1', isDigitalDrawing: true }] as Drawing[],
      });
      jest.spyOn(component.done, 'emit');
      jest.spyOn(sharedGraphicalTakeoffApi, 'exportDrawings').mockReturnValueOnce(Promise.reject('😢'));

      // act
      const pDownload = component.download();

      // assert
      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['digital1'], {
        includeHorizontalLengths: true,
        includeVerticalLengths: true,
        includeLegend: true,
      });
      expect(component.inProgress()).toBeTrue();
      expect(component.done.emit).not.toHaveBeenCalled();

      await pDownload;

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('😢');
      expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
      expect(component.inProgress()).toBeFalse();
      expect(component.done.emit).toHaveBeenCalled();
    });
  });

  describe('publishToConnect', () => {
    it('should publish digital drawings to Connect, track progress, and emit done output', async () => {
      // arrange
      createComponent({
        drawings: [
          { id: 'digital1', isDigitalDrawing: true },
          { id: 'digital2', isDigitalDrawing: true },
        ] as Drawing[],
        mode: 'publishToConnect',
      });
      jest.spyOn(component.done, 'emit');

      // act
      const pPublish = component.publishToConnect();

      // assert
      expect(component.inProgress()).toBeTrue();
      expect(component.done.emit).not.toHaveBeenCalled();

      await pPublish;

      expect(projectFilesFacade.getOrCreateFolder).toHaveBeenCalledWith(
        'drawingsFeature.publishDrawings.drawingsWithAnnotationsFolderName'
      );
      expect(sharedGraphicalTakeoffApi.exportDrawingsAsFiles).toHaveBeenCalledTimes(2);
      expect(sharedGraphicalTakeoffApi.exportDrawingsAsFiles).toHaveBeenCalledWith(['digital1'], {
        includeHorizontalLengths: true,
        includeVerticalLengths: true,
        includeLegend: true,
      });
      expect(sharedGraphicalTakeoffApi.exportDrawingsAsFiles).toHaveBeenCalledWith(['digital2'], {
        includeHorizontalLengths: true,
        includeVerticalLengths: true,
        includeLegend: true,
      });
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledTimes(2);
      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
      expect(component.inProgress()).toBeFalse();
      expect(component.done.emit).toHaveBeenCalled();
    });

    it('should return early if drawing is not digital', async () => {
      // arrange
      createComponent({
        drawings: [{ id: 'physical1', isDigitalDrawing: false }] as Drawing[],
        mode: 'publishToConnect',
      });
      jest.spyOn(component.done, 'emit');

      // act
      await component.publishToConnect();

      // assert
      expect(sharedGraphicalTakeoffApi.exportDrawingsAsFiles).not.toHaveBeenCalled();
      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(component.inProgress()).toBeTrue();
      expect(component.done.emit).not.toHaveBeenCalled();
    });

    it('should log errors, and still emit done output', async () => {
      // arrange
      createComponent({
        drawings: [{ id: 'digital1', isDigitalDrawing: true }] as Drawing[],
        mode: 'publishToConnect',
      });
      jest.spyOn(component.done, 'emit');
      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockReturnValueOnce(Promise.reject('😢'));

      // act
      const pPublish = component.publishToConnect();

      // assert
      expect(component.inProgress()).toBeTrue();
      expect(component.done.emit).not.toHaveBeenCalled();

      await pPublish;

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('😢');
      expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
      expect(component.inProgress()).toBeFalse();
      expect(component.done.emit).toHaveBeenCalled();
    });
  });

  describe('submit', () => {
    it('should call download when mode is download', async () => {
      // arrange
      createComponent({ drawings: [{ id: 'digital1', isDigitalDrawing: true }] as Drawing[] });
      jest.spyOn(component, 'download');
      jest.spyOn(component, 'publishToConnect');

      // act
      await component.submit();

      // assert
      expect(component.download).toHaveBeenCalled();
      expect(component.publishToConnect).not.toHaveBeenCalled();
    });

    it('should call publishToConnect when mode is publishToConnect', async () => {
      // arrange
      createComponent({
        drawings: [{ id: 'digital1', isDigitalDrawing: true }] as Drawing[],
        mode: 'publishToConnect',
      });
      jest.spyOn(component, 'download');
      jest.spyOn(component, 'publishToConnect');

      // act
      await component.submit();

      // assert
      expect(component.publishToConnect).toHaveBeenCalled();
      expect(component.download).not.toHaveBeenCalled();
    });
  });

  describe('translationPrefix', () => {
    it('should return download prefix when mode is download', () => {
      // arrange
      createComponent({ drawings: [] });

      // assert
      expect(component.translationPrefix()).toBe('drawingsFeature.downloadDrawings');
    });

    it('should return publish prefix when mode is publishToConnect', () => {
      // arrange
      createComponent({ drawings: [], mode: 'publishToConnect' });

      // assert
      expect(component.translationPrefix()).toBe('drawingsFeature.publishDrawings');
    });
  });

  describe('settings behavior', () => {
    it('should load settings from user preferences', () => {
      // arrange
      settingsMap.set('downloadDrawings_horizontalLengths', signal(false));
      settingsMap.set('downloadDrawings_verticalLengths', signal(true));
      settingsMap.set('downloadDrawings_legend', signal(false));

      // act
      createComponent({ drawings: [] });

      // assert
      expect(component.includeHorizontalLengths()).toBe(false);
      expect(component.includeVerticalLengths()).toBe(true);
      expect(component.includeLegend()).toBe(false);
    });

    it('should save changes back to settings', async () => {
      // arrange
      createComponent({ drawings: [] });
      const horizontalSetting = settingsMap.get('downloadDrawings_horizontalLengths');
      const verticalSetting = settingsMap.get('downloadDrawings_verticalLengths');
      const legendSetting = settingsMap.get('downloadDrawings_legend');

      // act
      component.includeHorizontalLengths.set(false);
      component.includeVerticalLengths.set(false);
      component.includeLegend.set(false);
      await fixture.whenStable();
      fixture.detectChanges();

      // assert
      expect(horizontalSetting?.()).toBe(false);
      expect(verticalSetting?.()).toBe(false);
      expect(legendSetting?.()).toBe(false);
    });
  });
});
