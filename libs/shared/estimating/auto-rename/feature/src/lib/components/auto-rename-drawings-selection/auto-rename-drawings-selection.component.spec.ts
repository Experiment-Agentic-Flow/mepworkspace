import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

import { AutoRenameDrawingsSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { AutoRenameDrawingsSelectionComponent } from './auto-rename-drawings-selection.component';
import { DrawingsSelectionGridComponent } from './drawings-selection-grid/drawings-selection-grid.component';

describe('AutoRenameDrawingsSelectionComponent', () => {
  beforeEach(async () => {
    jest.clearAllMocks();

    const autoRenameDrawingsSelectionFacadeStub = MockService(AutoRenameDrawingsSelectionFacade, {
      activeDrawingImage$: of({ id: '' } as any),
      selectedDrawingImages$: of([]),
    });

    const drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AutoRenameDrawingsSelectionComponent,
        MockComponent(DrawingsSelectionGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: AutoRenameDrawingsSelectionFacade,
          useFactory: () => autoRenameDrawingsSelectionFacadeStub,
        },
        {
          provide: DrawingsApi,
          useFactory: () => drawingsApi,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(AutoRenameDrawingsSelectionComponent, {
        set: {
          providers: [
            {
              provide: AutoRenameDrawingsSelectionFacade,
              useFactory: () => autoRenameDrawingsSelectionFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Drawings selection grid', () => {
    it('should show drawings on grid for auto rename', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.activeDrawingImage$ = new BehaviorSubject({
        id: 'id-1',
        name: 'name-1',
        numberText: 'number-text-1',
        imageUrl: 'image-url-1',
      }).asObservable();
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveDrawings$ = new BehaviorSubject([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          pngPath: 'image-url-1',
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          pngPath: 'image-url-2',
        },
      ] as any).asObservable();

      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const drawingsSelectionGridComponent = fixture.debugElement
        .query(By.directive(DrawingsSelectionGridComponent))
        .injector.get(DrawingsSelectionGridComponent);
      expect(drawingsSelectionGridComponent.drawingImages).toEqual([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          imageUrl: 'image-url-1',
          isActive: true,
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          imageUrl: 'image-url-2',
          isActive: false,
        },
      ]);
    });

    it('should show drawings on grid for auto rename if drawings pngpath is not null', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.activeDrawingImage$ = new BehaviorSubject({
        id: 'id-1',
        name: 'name-1',
        numberText: 'number-text-1',
        imageUrl: 'image-url-1',
      }).asObservable();
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveDrawings$ = new BehaviorSubject([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          pngPath: 'image-url-1',
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          pngPath: 'image-url-2',
        },
        ,
        {
          id: 'id-3',
          name: 'name-3',
          numberText: 'number-text-3',
        },
      ] as any).asObservable();

      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const drawingsSelectionGridComponent = fixture.debugElement
        .query(By.directive(DrawingsSelectionGridComponent))
        .injector.get(DrawingsSelectionGridComponent);
      expect(drawingsSelectionGridComponent.drawingImages).toEqual([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          imageUrl: 'image-url-1',
          isActive: true,
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          imageUrl: 'image-url-2',
          isActive: false,
        },
      ]);
    });

    it('should show selected drawings on grid for auto rename', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.selectedDrawingImages$ = of([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          imageUrl: 'image-url-1',
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          imageUrl: 'image-url-2',
        },
      ]);

      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const drawingsSelectionGridComponent = fixture.debugElement
        .query(By.directive(DrawingsSelectionGridComponent))
        .injector.get(DrawingsSelectionGridComponent);
      expect(drawingsSelectionGridComponent.selectedDrawingImageKeys).toEqual(['id-1', 'id-2']);
    });

    it('should emit an event when drawings are selected for auto rename', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.activeDrawingImage$ = of({ id: 'id-1' } as any);
      jest.spyOn(autoRenameDrawingsSelectionFacade, 'drawingImagesSelected');
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveDrawings$ = of([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          pngPath: 'image-url-1',
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          pngPath: 'image-url-2',
        },
        {
          id: 'id-3',
          name: 'name-3',
          numberText: 'number-text-3',
          pngPath: 'image-url-3',
        },
      ] as any);

      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const drawingsSelectionGridComponent = fixture.debugElement
        .query(By.directive(DrawingsSelectionGridComponent))
        .injector.get(DrawingsSelectionGridComponent);
      drawingsSelectionGridComponent.drawingImagesSelected.emit(['id-1', 'id-2']);

      expect(autoRenameDrawingsSelectionFacade.drawingImagesSelected).toHaveBeenCalledWith([
        {
          id: 'id-1',
          name: 'name-1',
          numberText: 'number-text-1',
          imageUrl: 'image-url-1',
          isActive: true,
        },
        {
          id: 'id-2',
          name: 'name-2',
          numberText: 'number-text-2',
          imageUrl: 'image-url-2',
          isActive: false,
        },
      ]);
    });
  });

  describe('Continue Button', () => {
    it('should enable the continue button when drawings are selected', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.selectedDrawingImages$ = of([{} as DrawingImage]);
      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      expect(continueButton.disabled).toBeFalsy();
    });

    it('should disable the continue button when drawings are not selected', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.selectedDrawingImages$ = of([]);
      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      expect(continueButton.disabled).toBeTruthy();
    });

    it('should dispatch an action when continue button is clicked', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.selectedDrawingImages$ = of([{} as DrawingImage]);
      jest.spyOn(autoRenameDrawingsSelectionFacade, 'continueClicked');
      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(autoRenameDrawingsSelectionFacade.continueClicked).toHaveBeenCalled();
    });
  });

  describe('Cancel Button', () => {
    it('should emit selectionCancelled when the cancel button is pressed', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      jest.spyOn(autoRenameDrawingsSelectionFacade, 'cancelClicked');
      const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(autoRenameDrawingsSelectionFacade.cancelClicked).toHaveBeenCalled();
    });
  });
});
