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
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsLinkComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkComponent>;
  let drawingsFacade: DrawingsFacade;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;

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

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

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
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        provideTranslocoLocale(),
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

    it('should sort allCurrentDrawings by full name in ngOnInit', () => {
      createComponent();
      component.selectedDrawings = [
        { name: 'B Drawing', numberText: '2' },
        { name: 'A Drawing', numberText: '1' },
        { name: 'C Drawing', numberText: '3' },
      ] as Drawing[];

      component.ngOnInit();

      expect(component.allCurrentDrawings[0].name).toBe('A Drawing');
      expect(component.allCurrentDrawings[0].numberText).toBe('1');
      expect(component.allCurrentDrawings[1].name).toBe('B Drawing');
      expect(component.allCurrentDrawings[1].numberText).toBe('2');
      expect(component.allCurrentDrawings[2].name).toBe('C Drawing');
      expect(component.allCurrentDrawings[2].numberText).toBe('3');
    });

    it('should sort new drawings by full name', () => {
      createComponent();
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      component.selectedDrawings = [<any>{ id: '1' }];
      drawingsFacade.currentActiveDrawings$ = of([
        { isDigitalDrawing: true, hasAnnotations: false, name: 'C Drawing', numberText: '3' },
        { isDigitalDrawing: true, hasAnnotations: false, name: 'A Drawing', numberText: '1' },
        { isDigitalDrawing: true, hasAnnotations: false, name: 'B Drawing', numberText: '2' },
      ] as Drawing[]);

      component.ngOnInit();

      expect(component.availableNewDrawings[0].name).toBe('A Drawing');
      expect(component.availableNewDrawings[0].numberText).toBe('1');
      expect(component.availableNewDrawings[1].name).toBe('B Drawing');
      expect(component.availableNewDrawings[1].numberText).toBe('2');
      expect(component.availableNewDrawings[2].name).toBe('C Drawing');
      expect(component.availableNewDrawings[2].numberText).toBe('3');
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
          useServiceEndpoint: false,
        },
        {
          correlationId: 'correlationId',
          originalDrawingId: '5678',
          originalDrawingName: 'current_drawing_2',
          revisedDrawingId: '91011',
          transformMatrix: null,
          estimateId: 'estimate-id',
          status: null,
          useServiceEndpoint: false,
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

    it('should sort the selectedLinkedDrawings by current drawing full name when adding a new item', () => {
      createComponent();

      const currentDrawing1 = <Drawing>{ id: '1', name: 'B Drawing', numberText: '2' };
      const currentDrawing2 = <Drawing>{ id: '2', name: 'A Drawing', numberText: '1' };
      const newDrawing1 = <ExtendedDrawing>{ id: '3', name: 'New B', numberText: 'NB', showLinkButton: false };
      const newDrawing2 = <ExtendedDrawing>{ id: '4', name: 'New A', numberText: 'NA', showLinkButton: false };

      component.allCurrentDrawings = [currentDrawing1, currentDrawing2];
      component.availableCurrentDrawings = [...component.allCurrentDrawings];
      component.availableNewDrawings = [newDrawing1, newDrawing2];
      component.selectedCurrentDrawing = currentDrawing1;
      component.selectedLinkedDrawings = [];

      component.addLinkedDrawingItem(currentDrawing1, newDrawing1);
      component.selectedCurrentDrawing = currentDrawing2;
      component.addLinkedDrawingItem(currentDrawing2, newDrawing2);

      expect(component.selectedLinkedDrawings.length).toBe(2);
      expect(component.selectedLinkedDrawings[0].currentDrawing.name).toBe('A Drawing');
      expect(component.selectedLinkedDrawings[0].currentDrawing.numberText).toBe('1');
      expect(component.selectedLinkedDrawings[1].currentDrawing.name).toBe('B Drawing');
      expect(component.selectedLinkedDrawings[1].currentDrawing.numberText).toBe('2');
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

    it('should sort the available new drawings when a drawing is unlinked', () => {
      createComponent();
      let allCurrentDrawings = [
        { id: '1', name: 'A Drawing', numberText: '1' },
        { id: '2', name: 'B Drawing', numberText: '2' },
      ] as Drawing[];

      let availableNewDrawings = [
        { id: '3', name: 'C Drawing', numberText: '3', showLinkButton: false },
      ] as ExtendedDrawing[];

      let linkedDrawingItem: LinkedDrawingItem = {
        currentDrawing: allCurrentDrawings[1],
        newDrawing: { id: '4', name: 'B Drawing', numberText: '2B', showLinkButton: false } as ExtendedDrawing,
        drawingNamesTooltip: '',
        showUnlinkButton: true,
      };

      component.allCurrentDrawings = [...allCurrentDrawings];
      component.availableNewDrawings = [...availableNewDrawings];
      component.selectedLinkedDrawings = [linkedDrawingItem];
      component.availableCurrentDrawings = [allCurrentDrawings[0]];

      component.onUnlinkDrawingsClicked(linkedDrawingItem);

      expect(component.availableCurrentDrawings.length).toBe(2);
      expect(component.availableNewDrawings.length).toBe(2);

      expect(component.availableNewDrawings[0].name).toBe('B Drawing');
      expect(component.availableNewDrawings[0].numberText).toBe('2B');
      expect(component.availableNewDrawings[1].name).toBe('C Drawing');
      expect(component.availableNewDrawings[1].numberText).toBe('3');
    });
  });

  describe('getAvailableCurrentDrawings', () => {
    it('should return current drawings not in selectedLinkedDrawings and maintain sort order', () => {
      createComponent();
      component.allCurrentDrawings = [
        { id: '1', name: 'C Drawing', numberText: '3' },
        { id: '2', name: 'A Drawing', numberText: '1' },
        { id: '3', name: 'B Drawing', numberText: '2' },
      ] as Drawing[];

      component.selectedLinkedDrawings = [
        {
          currentDrawing: { id: '1', name: 'C Drawing', numberText: '3' } as Drawing,
          newDrawing: { id: '4', name: 'New Drawing' } as Drawing,
          drawingNamesTooltip: '',
          showUnlinkButton: false,
        },
      ];

      const result = component.getAvailableCurrentDrawings();

      expect(result.length).toBe(2);
      expect(result[0].id).toBe('2');
      expect(result[0].name).toBe('A Drawing');
      expect(result[1].id).toBe('3');
      expect(result[1].name).toBe('B Drawing');
    });
  });

  describe('sortDrawingsByFullName', () => {
    it('should sort drawings by their full name (numberText + name)', () => {
      createComponent();
      const unsortedDrawings = [
        { name: 'Z Drawing', numberText: '3' },
        { name: 'A Drawing', numberText: '2' },
        { name: 'M Drawing', numberText: '1' },
        { name: 'Drawing with no number' },
      ] as Drawing[];

      const drawings = [...unsortedDrawings];
      (component as any).sortDrawingsByFullName(drawings);

      expect(drawings[0].name).toBe('M Drawing');
      expect(drawings[0].numberText).toBe('1');
      expect(drawings[1].name).toBe('A Drawing');
      expect(drawings[1].numberText).toBe('2');
      expect(drawings[2].name).toBe('Z Drawing');
      expect(drawings[2].numberText).toBe('3');
      expect(drawings[3].name).toBe('Drawing with no number');
    });

    it('should handle empty or undefined arrays', () => {
      createComponent();
      const emptyArray = [] as Drawing[];
      const getFullName = jest.spyOn(component as any, 'getFullName');

      (component as any).sortDrawingsByFullName(emptyArray);
      expect(emptyArray.length).toBe(0);

      (component as any).sortDrawingsByFullName(undefined);
      expect(getFullName).not.toHaveBeenCalled();
    });

    describe('getFullName', () => {
      it('should correctly concatenate numberText and name', () => {
        createComponent();

        const drawing1 = { name: 'Main Drawing', numberText: 'A101' } as Drawing;
        expect((component as any).getFullName(drawing1)).toBe('A101 - Main Drawing');

        const drawing2 = { name: 'Only Name' } as Drawing;
        expect((component as any).getFullName(drawing2)).toBe('Only Name');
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
  });
});
