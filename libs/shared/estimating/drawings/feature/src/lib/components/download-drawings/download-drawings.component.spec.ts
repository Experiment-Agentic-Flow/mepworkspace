import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { DownloadDrawingsComponent } from './download-drawings.component';

describe('DownloadDrawingsComponent', () => {
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let toastService: MepToastService;
  let userSettingsApi: UserSettingsApi;

  beforeEach(async () => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      exportDrawings: jest.fn().mockReturnValue(Promise.resolve()),
    });

    toastService = MockService(MepToastService, {
      error: jest.fn(),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: (_key, defaultValue) => signal(defaultValue),
    });

    await TestBed.configureTestingModule({
      imports: [
        DownloadDrawingsComponent,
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
        { provide: MepToastService, useValue: toastService },
        { provide: UserSettingsApi, useValue: userSettingsApi },
      ],
    }).compileComponents();
  });

  let component: DownloadDrawingsComponent;
  let fixture: ComponentFixture<DownloadDrawingsComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { drawings: Drawing[] }) {
    fixture = TestBed.createComponent(DownloadDrawingsComponent);
    fixture.componentRef.setInput('drawings', inputs.drawings);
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
});
