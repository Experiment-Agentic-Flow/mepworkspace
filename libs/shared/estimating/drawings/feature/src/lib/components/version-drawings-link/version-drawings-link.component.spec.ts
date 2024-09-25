import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsFailuresDialogComponent } from '../version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsLinkedGridComponent } from '../version-drawings-linked-grid/version-drawings-linked-grid.component';
import { VersionDrawingsProgressDialogComponent } from '../version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { VersionDrawingsSelectionGridComponent } from '../version-drawings-selection-grid/version-drawings-selection-grid.component';
import { VersionDrawingsLinkComponent } from './version-drawings-link.component';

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

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      completedVersionDrawingRequest$: EMPTY,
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
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: VersionDrawingsFacade, useFactory: () => versionDrawingsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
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
    it('should start the orchestration process with the first item in the array ', () => {
      createComponent();
      component.selectedLinkedDrawings = [<any>{ currentDrawing: <any>{ id: '1234' }, newDrawing: <any>{ id: '567' } }];
      component.inProgressDialogVisible = false;
      spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotations');

      component.copyAnnotationsToNewVersions();

      expect(versionDrawingsFacade.orchestrateCopyAnnotations).toHaveBeenCalledWith('1234', '567', null);
      expect(component.inProgressDialogVisible).toEqual(true);
    });
  });

  describe('showDrawingVersioningResults', () => {
    it('should set the failuresDialogVisible to true ', () => {
      createComponent();
      component.failuresDialogVisible = false;

      component.showDrawingVersioningResults();

      expect(component.failuresDialogVisible).toEqual(true);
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

  describe('onCancelDrawingVersioning', () => {
    it('should set the inProgressModelVisible to false ', () => {
      createComponent();
      component.inProgressDialogVisible = true;

      component.onCancelDrawingVersioning();

      expect(component.inProgressDialogVisible).toEqual(false);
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
