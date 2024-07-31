import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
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
      startAutoRename: jasmine.createSpy(),
    });

    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    drawingsService = MockService(DrawingsService);
    spyOnAllFunctions(drawingsService);

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [DxPopupTestDoubleComponent, RenameDrawingPopupComponent],
      providers: [
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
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
    it('should set rename context to "none"', () => {
      createComponent();
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('onSelectRenameMenuOption', () => {
    it('should set context to "manual", when manual option was selected', () => {
      createComponent().onSelectRenameMenuOption(RenameMenuOptions.ManualRename);
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('manual');
    });

    it('should set context to "auto", when auto option was selected', async () => {
      drawingsFacade.selectedDrawing$ = of({
        id: 'active-drawing-id',
        name: 'Active Drawing',
        pngPath: 'active-drawing-png-path',
        pdfPath: 'active-drawing-pdf-path',
      } as Drawing);

      await createComponent().onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('auto');
      expect(autoRenameApi.startAutoRename).toHaveBeenCalledWith({
        id: 'active-drawing-id',
        name: 'Active Drawing',
        imageUrl: 'active-drawing-png-path',
      });
    });
  });

  describe('on autoRenameCancelled$', () => {
    it('should set context to "none"', () => {
      createComponent();

      (autoRenameApi.autoRenameCancelled$ as Subject<void>).next();

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('on autoRenameCompleted$', () => {
    it('should set context to "none" and reload drawings', fakeAsync(() => {
      drawingsFacade.allActiveDrawings$ = of([
        {
          estimateId: 'estimate-id',
        },
      ] as Drawing[]);
      createComponent();

      (autoRenameApi.autoRenameCompleted$ as Subject<void>).next();
      tick();

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
      expect(drawingsFacade.loadAll).toHaveBeenCalledWith('estimate-id');
    }));
  });
});
