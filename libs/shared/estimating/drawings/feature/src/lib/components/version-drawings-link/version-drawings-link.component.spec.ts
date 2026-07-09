import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Guid } from 'guid-typescript';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsLinkedGridComponent } from '../version-drawings-linked-grid/version-drawings-linked-grid.component';
import { VersionDrawingsSelectionGridComponent } from '../version-drawings-selection-grid/version-drawings-selection-grid.component';
import { VersionDrawingsLinkComponent } from './version-drawings-link.component';
import { provideZoneChangeDetection } from '@angular/core';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsLinkComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkComponent>;
  let drawingsFacade: DrawingsFacade;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    jest.resetAllMocks();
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
        provideTranslocoLocale(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit');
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

    it(`should filter availableNewDrawings by removing items that are version greater than 1`, () => {
      createComponent();
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      component.selectedDrawings = [<any>{ id: '1' }];
      drawingsFacade.currentActiveDrawings$ = of(<any>[
        { id: '1', isDigitalDrawing: true, hasAnnotations: false },
        { id: '2', isDigitalDrawing: true, hasAnnotations: false },
        { id: '3', isDigitalDrawing: true, hasAnnotations: false, versionNumber: 1 },
        { id: '4', isDigitalDrawing: true, hasAnnotations: false, versionNumber: 2 },
      ]);
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.availableNewDrawings).toEqual(<any>[
        { id: '2', isDigitalDrawing: true, hasAnnotations: false, showLinkButton: false },
        { id: '3', isDigitalDrawing: true, hasAnnotations: false, versionNumber: 1, showLinkButton: false },
      ]);
    });

    it('should call autoLinkDrawings after setting availableNewDrawings', () => {
      createComponent();
      jest.spyOn(component, 'autoLinkDrawings');
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      component.selectedDrawings = [<any>{ id: '1' }];
      drawingsFacade.currentActiveDrawings$ = of(<any>[
        { id: '2', isDigitalDrawing: true, hasAnnotations: false },
      ]);
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.autoLinkDrawings).toHaveBeenCalled();
    });

    it('should auto-link matching drawings when currentActiveDrawings$ emits', () => {
      createComponent();
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01', isDigitalDrawing: true, hasAnnotations: false };
      const newDrawing = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-06-01', isDigitalDrawing: true, hasAnnotations: false };
      component.selectedDrawings = [currentDrawing];
      drawingsFacade.currentActiveDrawings$ = of(<any>[newDrawing]);
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.selectedLinkedDrawings.length).toBe(1);
      expect(component.selectedLinkedDrawings[0].currentDrawing).toEqual(currentDrawing);
      expect(component.selectedLinkedDrawings[0].newDrawing).toMatchObject({ id: '2' });
      expect(component.selectedLinkedDrawings[0].isAutoLinked).toBe(true);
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
    it('should start the orchestration process with an array of requests created from the selected linked items and emit copyingAnnotations', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');
      Guid.create = jest.fn().mockName('Guid.create').mockReturnValue('correlationId');
      createComponent();
      jest.spyOn(component.copyingAnnotations, 'emit');
      component.estimateId = 'estimate-id';
      component.selectedLinkedDrawings = <any>[
        { currentDrawing: <any>{ id: '1234', name: 'current_drawing_1' }, newDrawing: <any>{ id: '567' } },
        { currentDrawing: <any>{ id: '5678', name: 'current_drawing_2' }, newDrawing: <any>{ id: '91011' } },
      ];
      const orchestrateCopyAnnotationsSpy = jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotations');

      component.copyAnnotationsToNewVersions();
      expect(orchestrateCopyAnnotationsSpy).toHaveBeenCalledWith([
        {
          correlationId: 'correlationId',
          originalDrawingId: '1234',
          originalDrawingName: 'current_drawing_1',
          revisedDrawingId: '567',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: null,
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
      expect(component.copyingAnnotations.emit).toHaveBeenCalledWith(2);
    });

    it('should do nothing if no drawing have been chosen for linking', () => {
      Guid.create = jest.fn().mockName('Guid.create').mockReturnValue('correlationId');
      createComponent();
      jest.spyOn(component.copyingAnnotations, 'emit');
      component.estimateId = 'estimate-id';
      component.selectedLinkedDrawings = <any>[];
      const orchestrateCopyAnnotationsSpy = jest.spyOn(versionDrawingsFacade, 'orchestrateCopyAnnotations');

      component.copyAnnotationsToNewVersions();
      expect(orchestrateCopyAnnotationsSpy).not.toHaveBeenCalled();
      expect(component.copyingAnnotations.emit).not.toHaveBeenCalled();
    });
  });
  
  describe('onCurrentDrawingSelected', () => {
    it('should set the current selected Drawing', () => {
      createComponent();
      jest.spyOn(component, 'addLinkedDrawingItem').mockReturnValue();

      component.onCurrentDrawingSelected(<any>{ id: '5678' });

      expect(component.selectedCurrentDrawing).toEqual(<any>{ id: '5678' });
    });
  });

  describe('onNewDrawingLinkClicked', () => {
    it('should set the new selected Drawing only if a current drawing has already been selected', () => {
      createComponent();
      jest.spyOn(component, 'addLinkedDrawingItem').mockReturnValue();
      component.selectedCurrentDrawing = <any>{ id: '1234' };

      component.onNewDrawingLinkClicked(<any>{ id: '5678' });

      expect(component.addLinkedDrawingItem).toHaveBeenCalled();
    });

    it('should not set the new selected Drawing if a current drawing has not already been selected', () => {
      createComponent();
      jest.spyOn(component, 'addLinkedDrawingItem').mockReturnValue();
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
          isAutoLinked: false,
        },
      ]);
      expect(component.availableCurrentDrawings).toEqual([]);
      expect(component.availableNewDrawings).toEqual([]);
      expect(component.selectedCurrentDrawing).toBeNull();
      expect(component.drawingsSelectedQuantity).toEqual('1');
    });

    it('should set isAutoLinked to true on the linked item when called with isAutoLinked true', () => {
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

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected, true);

      expect(component.selectedLinkedDrawings).toEqual([
        {
          currentDrawing: <any>{ id: '1234', name: '1234' },
          newDrawing: <any>{ id: '5678', name: '5678', showLinkButton: false },
          drawingNamesTooltip: selectedCurrentDrawing.name + '  ' + arrowRight + '  ' + newDrawingSelected.name,
          showUnlinkButton: false,
          isAutoLinked: true,
        },
      ]);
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

    it('should select the next drawing in grid sort order after linking', () => {
      createComponent();
      const selectedCurrentDrawing = <any>{ id: '1', numberText: '1', name: 'Alpha' };
      const nextVisibleDrawing = <any>{ id: '3', numberText: '1', name: 'Bravo' };
      const otherDrawing = <any>{ id: '2', numberText: '2', name: 'Alpha' };
      const finalDrawing = <any>{ id: '4', numberText: '2', name: 'Bravo' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };

      component.allCurrentDrawings = [selectedCurrentDrawing, otherDrawing, nextVisibleDrawing, finalDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedCurrentDrawing).toEqual(nextVisibleDrawing);
    });

    it('should keep sort order stable when the next drawing has a null name', () => {
      createComponent();
      const selectedCurrentDrawing = <any>{ id: '1', numberText: '1', name: 'Alpha' };
      const blankNamedDrawing = <any>{ id: '2', numberText: '1', name: null };
      const nextVisibleDrawing = <any>{ id: '3', numberText: '1', name: 'Bravo' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };

      component.allCurrentDrawings = [selectedCurrentDrawing, blankNamedDrawing, nextVisibleDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedCurrentDrawing).toEqual(nextVisibleDrawing);
    });

    it('should keep sort order stable when the next drawing has an empty name', () => {
      createComponent();
      const selectedCurrentDrawing = <any>{ id: '1', numberText: '1', name: 'Alpha' };
      const blankNamedDrawing = <any>{ id: '2', numberText: '1', name: '' };
      const nextVisibleDrawing = <any>{ id: '3', numberText: '1', name: 'Bravo' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };

      component.allCurrentDrawings = [selectedCurrentDrawing, blankNamedDrawing, nextVisibleDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedCurrentDrawing).toEqual(nextVisibleDrawing);
    });

    it('should keep sort order stable when the current drawing has numberText but no name', () => {
      createComponent();
      const selectedCurrentDrawing = <any>{ id: '1', numberText: '1', name: null };
      const nextVisibleDrawing = <any>{ id: '2', numberText: '1', name: 'Bravo' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };

      component.allCurrentDrawings = [selectedCurrentDrawing, nextVisibleDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedCurrentDrawing).toEqual(nextVisibleDrawing);
    });

    it('should order drawings by numberText when the name is shared', () => {
      createComponent();
      const selectedCurrentDrawing = <any>{ id: '1', numberText: '10', name: 'Alpha' };
      const nextVisibleDrawing = <any>{ id: '2', numberText: '11', name: 'Alpha' };
      const newDrawingSelected = <any>{ id: '5678', name: '5678', showLinkButton: false };

      component.allCurrentDrawings = [selectedCurrentDrawing, nextVisibleDrawing];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawingSelected];
      component.selectedCurrentDrawing = selectedCurrentDrawing;
      component.selectedLinkedDrawings = [];
      component.drawingsSelectedQuantity = '0';

      component.addLinkedDrawingItem(selectedCurrentDrawing, newDrawingSelected);

      expect(component.selectedCurrentDrawing).toEqual(nextVisibleDrawing);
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
      jest.spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('autoLinkDrawings', () => {
    function setup() {
      createComponent();
      jest.spyOn(component, 'addLinkedDrawingItem');
    }

    it('should auto-link a current drawing to a new drawing with the same number text and a more recent createdDate', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).toHaveBeenCalledWith(currentDrawing, newDrawing, true);
    });

    it('should not auto-link when the new drawing createdDate is older than the current drawing', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-06-01' };
      const newDrawing = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-01-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });

    it('should not auto-link when the number text does not match', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '2', numberText: 'E2.2', name: 'Roof Plan', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });

    it('should not auto-link when the current drawing has a blank number text', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: '', name: 'Floor Plan', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '2', numberText: '', name: 'Floor Plan v2', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });

    it('should not auto-link when the new drawing has a blank number text', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '2', numberText: '', name: 'Floor Plan v2', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });

    it('should auto-link the most recent new drawing when multiple candidates share the same number text', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01' };
      const olderNewDrawing = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-03-01', showLinkButton: false };
      const newerNewDrawing = <any>{ id: '3', numberText: 'E1.1', name: 'Floor Plan v3', createdDate: '2024-09-01', showLinkButton: false };
      const middleNewDrawing = <any>{ id: '4', numberText: 'E1.1', name: 'Floor Plan v4', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [olderNewDrawing, newerNewDrawing, middleNewDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).toHaveBeenCalledTimes(1);
      expect(component.addLinkedDrawingItem).toHaveBeenCalledWith(currentDrawing, newerNewDrawing, true);
    });

    it('should not auto-link when the new drawing createdDate equals the current drawing createdDate', () => {
      setup();
      const currentDrawing = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-01-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing];
      component.availableCurrentDrawings = [currentDrawing];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).not.toHaveBeenCalled();
    });

    it('should not link the same new drawing to multiple current drawings sharing the same number text', () => {
      setup();
      const currentDrawing1 = <any>{ id: '1', numberText: 'E1.1', name: 'Floor Plan A', createdDate: '2024-01-01' };
      const currentDrawing2 = <any>{ id: '2', numberText: 'E1.1', name: 'Floor Plan B', createdDate: '2024-01-01' };
      const newDrawing = <any>{ id: '3', numberText: 'E1.1', name: 'Floor Plan v2', createdDate: '2024-06-01', showLinkButton: false };
      component.allCurrentDrawings = [currentDrawing1, currentDrawing2];
      component.availableCurrentDrawings = [currentDrawing1, currentDrawing2];
      component.availableNewDrawings = [newDrawing];
      component.selectedLinkedDrawings = [];

      component.autoLinkDrawings();

      expect(component.addLinkedDrawingItem).toHaveBeenCalledTimes(1);
      expect(component.addLinkedDrawingItem).toHaveBeenCalledWith(currentDrawing1, newDrawing, true);
    });
  });
});
