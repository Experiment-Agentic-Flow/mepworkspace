import { signal, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingSelectionComponent } from './drawing-selection.component';

describe('DrawingSelectionComponent', () => {
  let component: DrawingSelectionComponent;
  let fixture: ComponentFixture<DrawingSelectionComponent>;
  let drawingsFacade: DrawingsFacade;
  const drawingList = [
    { id: 'id1', name: 'ABC' },
    { id: 'id2', name: 'abc' },
    { id: 'id3', name: 'def', numberText: '123' },
  ] as Drawing[];

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of([]);

    @Pipe({
      name: 'drawingFullName',
      standalone: true
    })
    class MockDrawingFullNamePipe implements PipeTransform {
      transform(drawing: Drawing): string {
        if (!drawing) {
          return '';
        }
        if (drawing.numberText) {
          return `${drawing.numberText} - ${drawing.name}`;
        } else {
          return drawing.name;
        }
      }
    }

    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        NgSelectModule,
        MockDrawingFullNamePipe,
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
      jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
        return translations[key] || '';
      });
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      fixture.componentRef.setInput('selectedDrawingId', multipleValues);
      fixture.detectChanges();

      expect(component.selectedDrawing()).toEqual({ id: multipleValues, name: translatedMultipleValues } as Drawing);
    });

    it('should apply italic-text when selectedDrawing id is MULTIPLE_VALUES', fakeAsync(() => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      fixture.componentRef.setInput('selectedDrawingId', 'Multiple Values');
      fixture.detectChanges();

      const ngSelectComponent = fixture.debugElement.query(By.directive(NgSelectComponent))
        .componentInstance as NgSelectComponent;
      ngSelectComponent.open();

      tick(100);
      fixture.detectChanges();

      const drawingElement = fixture.debugElement.query(By.css('#drawingName'));
      expect(drawingElement).toBeTruthy();
      expect(drawingElement.classes['italic-text']).toBeTruthy();
      const drawingContent = drawingElement.nativeElement.textContent?.trim();
      expect(drawingContent).toContain('drawingsFeature.graphicalTakeoff.multipleValues');
    }));
  });

  describe('filteredSortedDrawings()', () => {
    it('should show filtered sorted list of drawings', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      const expected = 'ABC';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
      ] as Drawing[]);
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

    it('should show all items in the list of drawings when there is no filter', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();
      const expected = '';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual(drawingList);
    });

    it('should return filtered list with drawings when search key are found on number text', () => {
      drawingsFacade.allActiveDrawings = signal(drawingList);
      createComponent();

      const expected = '123';
      component.handleDrawingSearch(expected);

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id3', name: 'def', numberText: '123' },
      ] as Drawing[]);
    });

    it('should filter drawings when searching with number-name pattern with separator', () => {
      const extendedDrawingList = [
        ...drawingList,
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' }
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(extendedDrawingList);
      createComponent();

      component.handleDrawingSearch('E1.1 - Floor');

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' }
      ] as Drawing[]);
    });

    it('should filter drawings when searching with partial number-name pattern', () => {
      const extendedDrawingList = [
        ...drawingList,
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' },
        { id: 'id5', name: 'Ceiling Plan', numberText: 'E1.2' }
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(extendedDrawingList);
      createComponent();

      component.handleDrawingSearch('E1 - Plan');

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' },
        { id: 'id5', name: 'Ceiling Plan', numberText: 'E1.2' }
      ] as Drawing[]);
    });

    it('should handle search with multiple hyphens in the search string', () => {
      const extendedDrawingList = [
        ...drawingList,
        { id: 'id4', name: 'First-Floor Plan', numberText: 'E1.1' }
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(extendedDrawingList);
      createComponent();

      component.handleDrawingSearch('E1.1 - First-Floor');

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id4', name: 'First-Floor Plan', numberText: 'E1.1' }
      ] as Drawing[]);
    });

    it('should not return drawings when pattern matches but drawing has no numberText', () => {
      const extendedDrawingList = [
        ...drawingList,
        { id: 'id4', name: 'First Floor Plan' } // No numberText
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(extendedDrawingList);
      createComponent();

      // This search includes a hyphen but should not match the drawing without numberText
      component.handleDrawingSearch('ANY - First Floor');

      expect(component.filteredSortedDrawings()).toEqual([]);
    });

    it('should handle search with trimmed spaces around hyphen', () => {
      const extendedDrawingList = [
        ...drawingList,
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' }
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(extendedDrawingList);
      createComponent();

      component.handleDrawingSearch('E1.1    -    Floor');

      expect(component.filteredSortedDrawings()).toEqual([
        { id: 'id4', name: 'Floor Plan', numberText: 'E1.1' }
      ] as Drawing[]);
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

  describe('onOpenDrawingSelect()', () => {
    it('should set focus on the text search input when drawings dropdown is opened', () => {
      drawingsFacade.allActiveDrawings = signal([]);
      createComponent();
      fixture.detectChanges();

      const ngSelect = fixture.debugElement.query(By.css('ng-select')).nativeElement;
      const setFocusSpy = jest.spyOn(component, 'onOpenDrawingSelect');

      ngSelect.dispatchEvent(new Event('open'));

      expect(setFocusSpy).toHaveBeenCalled();
    });
  });
});
