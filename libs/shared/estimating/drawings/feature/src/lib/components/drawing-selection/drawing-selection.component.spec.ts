import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingSelectionComponent } from './drawing-selection.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule, MockService } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { signal } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('DrawingSelectionComponent', () => {
  let component: DrawingSelectionComponent;
  let fixture: ComponentFixture<DrawingSelectionComponent>;
  let drawingsFacade: DrawingsFacade;
  const drawingList = [
    { id: 'id1', name: 'ABC' },
    { id: 'id2', name: 'abc' },
    { id: 'id3', name: 'def' },
  ] as any;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of([]);

    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        MockModule(NgSelectModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [DrawingSelectionComponent],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        {
          provide: StateService,
          useValue: {
            clearSession() {},
          },
        },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    drawingsFacade.allActiveDrawings = signal(drawingList);
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('selectedDrawing', () => {
    it('should show selected drawing', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      const expected = 'id2';
      fixture.componentRef.setInput('selectedDrawingId', expected);
      fixture.detectChanges();

      expect(component.selectedDrawing()).toEqual({ id: 'id2', name: 'abc' } as Drawing);
    });

    it('should show drawing with translated multiple values name when multiple drawings are selected', () => {
      const multipleValues = 'Multiple Values';
      const translatedMultipleValues = 'Multiple Values Translated';
      const translocoService = TestBed.inject(TranslocoService);
      const translations = {
        'drawingsFeature.graphicalTakeoff.multipleValues': translatedMultipleValues,
      };
      spyOn(translocoService, 'translate').and.callFake((key: string) => {
        return translations[key] || '';
      });
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      fixture.componentRef.setInput('selectedDrawingId', multipleValues);
      fixture.detectChanges();

      expect(component.selectedDrawing()).toEqual({ id: multipleValues, name: translatedMultipleValues } as Drawing);
    });
  });

  describe('filteredSortedDrawings()', () => {
    it('should show filtered sorted list of drawings', () => {
      const sortSpy = spyOn(Array.prototype, 'sort').and.callThrough();
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      const expected = 'ABC';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
      ] as Drawing[]);
      expect(sortSpy).toHaveBeenCalled();
    });

    it('should show no items in the list of drawings when no matches found', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      const expected = 'id10';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual([]);
    });

    it('should show no items if drawings are empty', () => {
      drawingsFacade.allActiveDrawings = signal([]);
      createComponent();
      const expected = 'abc';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual([]);
    });
  });

  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawingIdChange', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      const selectedDrawing = { id: 'id2', name: 'abc' } as Drawing;
      createComponent();
      const drawingSelectionChangedSpy = spyOn(component.drawingSelectionChanged, 'emit');
      fixture.componentRef.setInput('selectedDrawingId', selectedDrawing.id);
      fixture.detectChanges();

      component.onSelectedDrawingChanged(selectedDrawing);

      expect(drawingSelectionChangedSpy).toHaveBeenCalledWith(selectedDrawing);
    });
  });

  describe('handleDrawingSearch()', () => {
    it('should set drawingSearchText and call filterDrawings function', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      const expected = 'search123';

      component.handleDrawingSearch(expected);

      expect(component.drawingSearchText()).toEqual(expected);
    });
  });

  describe('clearDrawingSearch()', () => {
    it('should set drawingSearchText on empty string', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      component.drawingSearchText.set('search123');

      component.clearDrawingSearch();

      expect(component.drawingSearchText()).toEqual('');
    });
  });

  describe('onCloseDrawingSelect()', () => {
    it('should set drawingSearchText on empty string', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      component.drawingSearchText.set('search123');

      component.onCloseDrawingSelect();

      expect(component.drawingSearchText()).toEqual('');
    });
  });

  // it('should set selected drawing on initial loading', () => {
  //   fixture = TestBed.createComponent(DrawingSelectionComponent);
  //   component = fixture.componentInstance;
  //   const drawingsFacade = TestBed.inject(DrawingsFacade);
  //   drawingsFacade.allActiveDrawings$ = of(drawingList);
  //   component.selectedDrawingId = 'id1';
  //   fixture.detectChanges();
  //   expect(component.selectedDrawing).toEqual({ id: 'id1', name: 'ABC' });
  // });

  // it('should show un filtered drawings on initial loading', () => {
  //   fixture = TestBed.createComponent(DrawingSelectionComponent);
  //   component = fixture.componentInstance;
  //   const drawingsFacade = TestBed.inject(DrawingsFacade);
  //   drawingsFacade.allActiveDrawings$ = of(drawingList);
  //   component.selectedDrawingId = 'id1';
  //   fixture.detectChanges();

  //   expect(component.drawings).toEqual(drawingList);
  // });

  // it('onCloseDrawingSelect should set and call filterDrawings function', () => {
  //   component.drawingSearchText = '';
  //   const searchSpy = spyOn(component, 'filterDrawings');

  //   component.onCloseDrawingSelect();

  //   expect(component.drawingSearchText).toEqual('');
  //   expect(searchSpy).toHaveBeenCalledWith('');
  // });

  // describe('filterDrawings()', () => {
  //   it('should show filtered list', () => {
  //     component.allDrawings = drawingList;
  //     const expected = 'ABC';
  //     component.handleDrawingSearch(expected);

  //     expect(component.drawings).toEqual([
  //       { id: 'id1', name: 'ABC' },
  //       { id: 'id2', name: 'abc' },
  //     ]);
  //   });

  //   it('should show no items in the list when no matches found', () => {
  //     component.allDrawings = drawingList;
  //     const expected = 'id10';
  //     component.handleDrawingSearch(expected);

  //     expect(component.drawings).toEqual([]);
  //   });

  //   it('should show no items if drawings are empty', () => {
  //     component.allDrawings = [];
  //     const expected = 'abc';
  //     component.handleDrawingSearch(expected);

  //     expect(component.drawings).toEqual([]);
  //   });
  // });

  // describe('ngOnChanges', () => {
  //   it('should update selectedDrawing id selectedDrawingId is found in the list of drawings', () => {
  //     const drawings: Drawing[] = [
  //       { id: '1', name: 'Drawing 1' } as Drawing,
  //       { id: '2', name: 'Drawing 2' } as Drawing,
  //     ];
  //     component.allDrawings = drawings;

  //     const changes: SimpleChanges = {
  //       selectedDrawingId: new SimpleChange(null, '2', false),
  //     };

  //     component.ngOnChanges(changes);

  //     expect(component.selectedDrawing).toEqual({ id: '2', name: 'Drawing 2' });
  //   });

  //   it('should handle selectedDrawingId that is not found in the list of drawings for multiple values case', () => {
  //     const drawings: Drawing[] = [
  //       { id: '1', name: 'Drawing 1' } as Drawing,
  //       { id: '2', name: 'Drawing 2' } as Drawing,
  //     ];
  //     component.allDrawings = drawings;

  //     const changes: SimpleChanges = {
  //       selectedDrawingId: new SimpleChange(null, 'multiple values', false),
  //     };

  //     component.ngOnChanges(changes);

  //     expect(component.selectedDrawing).toEqual({ name: 'multiple values' } as Drawing);
  //   });
  // });
});
