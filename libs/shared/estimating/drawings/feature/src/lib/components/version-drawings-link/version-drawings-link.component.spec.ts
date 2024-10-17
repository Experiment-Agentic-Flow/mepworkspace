import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem, VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { provideTranslocoLocale, TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsFailuresDialogComponent } from '../version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsLinkedGridComponent } from '../version-drawings-linked-grid/version-drawings-linked-grid.component';
import { VersionDrawingsProgressDialogComponent } from '../version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { VersionDrawingsSelectionGridComponent } from '../version-drawings-selection-grid/version-drawings-selection-grid.component';
import { VersionDrawingsLinkComponent } from './version-drawings-link.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Guid } from 'guid-typescript';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsLinkComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkComponent>;
  let drawingsFacade: DrawingsFacade;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      currentActiveDrawings$: EMPTY,
    });
    const toastServiceStub = MockService(ToastService);

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      requestsInProgress$: EMPTY,
    });
    estimatesApi = {
      selectedEstimateId$: of('estimate-id'),
    } as EstimatesApi;

    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsLinkComponent,
        MockComponent(NewVersionDrawingsGridComponent),
        MockComponent(VersionDrawingsSelectionGridComponent),
        MockComponent(VersionDrawingsLinkedGridComponent),
        MockComponent(VersionDrawingsProgressDialogComponent),
        MockComponent(VersionDrawingsFailuresDialogComponent),
        MockComponent(SnackbarComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: VersionDrawingsFacade, useFactory: () => versionDrawingsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set the selectedEstimateId', () => {
      createComponent();

      expect(component.estimateId).toEqual('estimate-id');
    });
  });

  describe('ngOnInit', () => {

    describe('versionDrawingsFacade.requestsInProgress$', () => {
      it('should set inProgressDialogVisible to false if all requests in progress have completed and call showDrawingVersioningResults', () => {
        const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
        versionDrawingsFacade.requestsInProgress$ = of(<any>[{
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        }]);
        createComponent();
        component.inProgressDialogVisible = true;
        spyOn(component, 'showDrawingVersioningResults').and.returnValue();

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.inProgressDialogVisible).toEqual(false);
        expect(component.showDrawingVersioningResults).toHaveBeenCalledWith(<any>[{
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        }]);
      });

      it('should set inProgressDialogVisible to false if there are no requests but not call showDrawingVersioningResults', () => {
        const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
        versionDrawingsFacade.requestsInProgress$ = of(<any>[]);
        createComponent();
        component.inProgressDialogVisible = true;
        spyOn(component, 'showDrawingVersioningResults').and.returnValue();

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.inProgressDialogVisible).toEqual(false);
        expect(component.showDrawingVersioningResults).not.toHaveBeenCalled();
      });

      it('should not set inProgressDialogVisible to false if all requests in progress have not completed', () => {
        const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
        versionDrawingsFacade.requestsInProgress$ = of(<any>[{
          status: null,
        }]);
        createComponent();
        component.inProgressDialogVisible = true;
        spyOn(component, 'showDrawingVersioningResults').and.returnValue();

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.inProgressDialogVisible).toEqual(true);
        expect(component.showDrawingVersioningResults).not.toHaveBeenCalled();
      });

      it('should update the progress dialog text to show the latest progress when a request completes and not all requests in progress have completed', () => {
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService,'translate');
        const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
        versionDrawingsFacade.requestsInProgress$ = of(<any>[{
          status: null,
        },
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          status: VersionDrawingRequestStatus.Failed,
        },
      ]);
        createComponent();
        component.progressText = '';


        component.ngOnInit();
        fixture.detectChanges();
        expect(translocoService.translate).toHaveBeenCalledWith('drawingsFeature.batchDrawingVersioning.progressDialogText',
          {
            requestsCompleted: 2,
            totalRequests: 3,
          }
        );
      });
    });

    it('should set the selected Drawings quantity to 0 and drawingsSelectedOfQuantity to the lenth of the selected Drawings', () => {
      createComponent();
      component.drawingsSelectedQuantity = '';
      component.drawingsSelectedOfQuantity = '0';
      component.selectedDrawings = <any>[{ id: '1234' }, { id: '5678' }];
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.drawingsSelectedQuantity).toEqual('0');
      expect(component.drawingsSelectedOfQuantity).toEqual('2');
    });

    it(`should set the available new drawings to the current active drawings minus the selected drawings that are being compared
      which is an array of ExtendedDrawing objects which includes a showLinkButton property which is set to false `, () => {
      createComponent();
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      component.selectedDrawings = [<any>{ id: '1' }, { id: '4' }];
      drawingsFacade.currentActiveDrawings$ = of(<any>[
        { id: '1', isDigitalDrawing: true, hasAnnotations: false },
        { id: '2', isDigitalDrawing: false, hasAnnotations: false },
        { id: '3', isDigitalDrawing: true, hasAnnotations: true },
        { id: '4', isDigitalDrawing: true, hasAnnotations: false },
        { id: '5', isDigitalDrawing: false, hasAnnotations: false },
        { id: '6', isDigitalDrawing: true, hasAnnotations: false },
      ]);
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.availableNewDrawings).toEqual(<any>[
        { id: '6', isDigitalDrawing: true, hasAnnotations: false, showLinkButton: false },
      ]);
    });
  });

  describe('cancelClicked', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.cancelClicked();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('copyAnnotationsToNewVersions', () => {
    it('should start the orchestration process with an array of requests created from the selected linked items', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService,'translate');
      Guid.create = jasmine.createSpy().and.returnValue('correlationId');
      createComponent();
      component.estimateId = 'estimate-id';
      component.selectedLinkedDrawings = <any>[
        { currentDrawing: <any>{ id: '1234', name: 'current_drawing_1' }, newDrawing: <any>{ id: '567' } },
        { currentDrawing: <any>{ id: '5678', name: 'current_drawing_2' }, newDrawing: <any>{ id: '91011' } },
      ];
      component.inProgressDialogVisible = false;
      const orchestrateCopyAnnotationsSpy = spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotations');

      component.copyAnnotationsToNewVersions();

      expect(component.cancellingInProgress).toEqual(false);
      expect(orchestrateCopyAnnotationsSpy).toHaveBeenCalledWith([
        {
          correlationId: 'correlationId',
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: null
        },
        {
          correlationId: 'correlationId',
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: null,
        },
      ]);
      expect(translocoService.translate).toHaveBeenCalledWith('drawingsFeature.batchDrawingVersioning.progressDialogText',
        {
          requestsCompleted: 0,
          totalRequests: 2,
        }
      );
    });
  });

  describe('showDrawingVersioningResults', () => {
    it(`should set the total successes, refresh the drawings list, show a success snackbar and clear the requestsInProgress
      if all requests completed successfully`, () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingsFacade,'orchestrateCopyAnnotationsToNewDrawingsCompleted');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade,'refreshDrawings');
      createComponent();
      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).toBeNull();
      expect(component.drawingVersioningSuccessSnackbarConfig).toBeNull();

      component.failuresDialogVisible = false;
      component.estimateId = 'estimate-id';

      component.showDrawingVersioningResults(<any>[
        {
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);

      fixture.detectChanges();

      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).not.toBeNull();
      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-id');
      expect(component.failuresDialogVisible).toEqual(false);
      expect(component.drawingVersioningSuccessSnackbarConfig).toEqual({
        id: 'drawingVersioningSuccess',
        content: 'drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',
        type: 'snack-success',
        icon: '',
        showCloseBtn: true,
      })
    });

    it(`should show the failures dialog with the list of failures and refresh the drawings but still clear the requestsInProgress
      if all requests didnt complete successfully`, () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingsFacade,'orchestrateCopyAnnotationsToNewDrawingsCompleted');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade,'refreshDrawings');
      createComponent();
      component.failuresDialogVisible = false;
      component.estimateId = 'estimate-id';

      component.showDrawingVersioningResults(<any>[
        {
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.Failed,
        },
        {
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);

      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-id');
      expect(component.failuresDialogVisible).toEqual(true);
      expect(component.inProgressDialogVisible).toEqual(false);
    });
  });

  describe('onCloseFailuresDialog', () => {
    it('should set the failuresDialogVisible to false ', () => {
      createComponent();
      component.failuresDialogVisible = true;

      component.onCloseFailuresDialog();

      expect(component.failuresDialogVisible).toEqual(false);
    });
  });

  describe('drawingVersioningSuccessCloseClicked', () => {
    it('should hide the success snack bar ', () => {
      createComponent();
      component.drawingVersioningSuccessSnackbarConfig = {
        id: 'drawingVersioningSuccess',
        content: 'drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess',
        type: 'snack-success',
        icon: '',
        showCloseBtn: true,
      };

      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).not.toBeNull();

      component.drawingVersioningSuccessCloseClicked();
      fixture.detectChanges();
      expect(fixture.debugElement.nativeElement.querySelector('mep-snackbar')).toBeNull();
      expect(component.drawingVersioningSuccessSnackbarConfig).toBeNull();
    });
  });


  describe('onCancelDrawingVersioning', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawingsCancelled and keep inProgressModelVisible open', () => {
      const versionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingsFacade,'orchestrateCopyAnnotationsToNewDrawingsCancelled');
      createComponent();

      versionDrawingsFacade.requestsInProgress$ = of(<any>[{
          status: null,
        },
        {
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
        {
          status: VersionDrawingRequestStatus.Cancelled,
        },
      ]);

      component.inProgressDialogVisible = true;

      component.onCancelDrawingVersioning();

      expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).toHaveBeenCalled();
      expect(component.cancellingInProgress).toEqual(true);
      expect(component.inProgressDialogVisible).toEqual(true);
    });
  });

  describe('onCurrentDrawingSelected', () => {
    it('should set the current selected Drawing', () => {
      createComponent();
      spyOn(component, 'addLinkedDrawingItem').and.returnValue();

      component.onCurrentDrawingSelected(<any>{ id: '5678' });

      expect(component.selectedCurrentDrawing).toEqual(<any>{ id: '5678' });
    });
  });

  describe('onNewDrawingLinkClicked', () => {
    it('should set the new selected Drawing only if a current drawing has already been selected', () => {
      createComponent();
      spyOn(component, 'addLinkedDrawingItem').and.returnValue();
      component.selectedCurrentDrawing = <any>{ id: '1234' };

      component.onNewDrawingLinkClicked(<any>{ id: '5678' });

      expect(component.addLinkedDrawingItem).toHaveBeenCalled();
    });

    it('should not set the new selected Drawing if a current drawing has not already been selected', () => {
      createComponent();
      spyOn(component, 'addLinkedDrawingItem').and.returnValue();
      component.selectedCurrentDrawing = null;

      component.onNewDrawingLinkClicked(<any>{ id: '5678' });

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });
  });

  describe('addLinkedDrawingItem', () => {
    it(`should add a new linkedDrawings item when the selectedCurrentDrawing and selectedNewDrawing have been set
      and remove the current drawing from the list to pick from and remove the new drawing from the list to pick from `, () => {
      createComponent();
      const arrowRight = '\u2B9E';
      const selectedCurrentDrawing = <any>{ id: '1234', name: '1234' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };
      component.allCurrentDrawings = [selectedCurrentDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedLinkedDrawings).toEqual([
        {
          currentDrawing: <any>{ id: '1234', name: '1234' },
          newDrawing: <any>{ id: '5678', name: '5678', showLinkButton: false },
          drawingNamesTooltip: selectedCurrentDrawing.name + '  ' + arrowRight + '  ' + newDrawingSelected.name,
          showUnlinkButton: false,
        },
      ]);
      expect(component.availableCurrentDrawings).toEqual([]);
      expect(component.availableNewDrawings).toEqual([]);
      expect(component.selectedCurrentDrawing).toBeNull();
      expect(component.drawingsSelectedQuantity).toEqual('1');
    });

    it('should getDrawingByIndex', () => {
      createComponent();
      let drawings = [{ id: '1' }, { id: '2' }, { id: '3' }] as Drawing[];

      let drawing = component.getDrawingByIndex(drawings, 0);
      expect(drawing.id).toBe('1');

      drawing = component.getDrawingByIndex(drawings, 5);
      expect(drawing.id).toBe('3');

      drawing = component.getDrawingByIndex([], 0);
      expect(drawing).toBeNull();
    });
  });

  describe('onUnlinkDrawingsClicked', () => {
    it('should return the linked drawings to where they came from', () => {
      createComponent();
      let allCurrentDrawings = [{ id: '1' }, { id: '2' }, { id: '3' }] as Drawing[];
      let availableNewDrawings = [
        { id: '5', showLinkButton: false },
        { id: '6', showLinkButton: false },
        { id: '7', showLinkButton: false },
      ] as ExtendedDrawing[];

      let linkedDrawingItem: LinkedDrawingItem = {
        currentDrawing: allCurrentDrawings[2],
        newDrawing: availableNewDrawings[2],
        drawingNamesTooltip: '',
        showUnlinkButton: true,
      };

      component.allCurrentDrawings = [...allCurrentDrawings];
      component.availableNewDrawings = [availableNewDrawings[0], availableNewDrawings[1]];
      component.selectedLinkedDrawings = [linkedDrawingItem];
      component.availableCurrentDrawings = component.getAvailableCurrentDrawings();
      component.drawingsSelectedQuantity = '1';

      component.onUnlinkDrawingsClicked(linkedDrawingItem);

      expect(component.availableCurrentDrawings.length).toBe(3);
      expect(component.availableCurrentDrawings[2].id).toBe('3');
      expect(component.availableNewDrawings.length).toBe(3);
      expect(component.availableNewDrawings[2].id).toBe('7');
      expect(component.selectedLinkedDrawings.length).toBe(0);
      expect(component.drawingsSelectedQuantity).toBe('0');
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from all subscriptions', () => {
      createComponent();
      spyOn(component.unsubscribe$, 'next');
      spyOn(versionDrawingsFacade, 'disconnectVersionDrawingHub');
      component.ngOnDestroy();

      expect(versionDrawingsFacade.disconnectVersionDrawingHub).toHaveBeenCalledWith('estimate-id');
      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
