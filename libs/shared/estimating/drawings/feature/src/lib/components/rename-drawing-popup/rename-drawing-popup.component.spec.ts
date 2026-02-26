import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { RenameDrawingMenuComponent } from '../rename-drawing-menu/rename-drawing-menu.component';
import { RenameDrawingComponent } from '../rename-drawing/rename-drawing.component';
import { RenameDrawingPopupComponent } from './rename-drawing-popup.component';

describe('RenameDrawingPopupComponent', () => {
  let component: RenameDrawingPopupComponent;
  let fixture: ComponentFixture<RenameDrawingPopupComponent>;

  let autoRenameApi: AutoRenameApi;
  let drawingsFacade: DrawingsFacade;
  let drawingsService: DrawingsService;

  beforeEach(async () => {
    autoRenameApi = MockService(AutoRenameApi, {
      autoRenameCancelled$: new Subject<void>(),
      autoRenameCompleted$: new Subject<void>(),
      startAutoRename: jest.fn().mockName('startAutoRename'),
    });

    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    drawingsService = MockService(DrawingsService);
    spyOnAllFunctions(drawingsService);

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [
        DxPopupTestDoubleComponent,
        RenameDrawingPopupComponent,
        MockComponent(RenameDrawingMenuComponent),
        MockComponent(RenameDrawingComponent),
      ],
      providers: [
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(RenameDrawingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('constructor', () => {
    it('should set rename context to none', () => {
      createComponent();
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('onSelectRenameMenuOption', () => {
    it('should set context to manual, when manual option was selected', async () => {
      await createComponent().onSelectRenameMenuOption(RenameMenuOptions.ManualRename);
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('manual');
    });

    it('should set context to auto, when auto option was selected', async () => {
      drawingsFacade.selectedDrawing$ = of({
        id: 'active-drawing-id',
        name: 'Active Drawing',
        pngPath: 'active-drawing-png-path',
        pdfPath: 'active-drawing-pdf-path',
      } as Drawing);

      createComponent();
      await component.onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('auto');
      expect(autoRenameApi.startAutoRename).toHaveBeenCalledWith({
        id: 'active-drawing-id',
        name: 'Active Drawing',
        imageUrl: 'active-drawing-png-path',
      });
    });
  });

  describe('on autoRenameCancelled$', () => {
    it('should set context to none', () => {
      createComponent();

      (autoRenameApi.autoRenameCancelled$ as Subject<void>).next();

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('on autoRenameCompleted$', () => {
    it('should set context to none and reload drawings', async () => {
      jest.useFakeTimers();
      drawingsFacade.allActiveDrawings$ = of([
        {
          estimateId: 'estimate-id',
        },
      ] as Drawing[]);
      createComponent();

      (autoRenameApi.autoRenameCompleted$ as Subject<void>).next();
      await jest.runAllTimersAsync();

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
      expect(drawingsFacade.loadAll).toHaveBeenCalledWith('estimate-id');

      jest.useRealTimers();
    });
  });
});
