import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingSelectionComponent } from './drawing-selection.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { SimpleChange, SimpleChanges } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('DrawingSelectionComponent', () => {
  let component: DrawingSelectionComponent;
  let fixture: ComponentFixture<DrawingSelectionComponent>;
  let drawingsFacadeStub: DrawingsFacade;
  const drawingList = [
    { id: 'id1', name: 'ABC' },
    { id: 'id2', name: 'abc' },
    { id: 'id3', name: 'def' },
  ] as any;

  beforeEach(async () => {
    drawingsFacadeStub = <any>{
      allActiveDrawings$: of([]),
    };
    await TestBed.configureTestingModule({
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
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        {
          provide: StateService,
          useValue: {
            clearSession() {},
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set selected drawing on initial loading', () => {
    fixture = TestBed.createComponent(DrawingSelectionComponent);
    component = fixture.componentInstance;
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of(drawingList);
    component.selectedDrawingId = 'id1';
    fixture.detectChanges();
    expect(component.selectedDrawing).toEqual({ id: 'id1', name: 'ABC' });
  });

  it('should show un filtered drawings on initial loading', () => {
    fixture = TestBed.createComponent(DrawingSelectionComponent);
    component = fixture.componentInstance;
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of(drawingList);
    component.selectedDrawingId = 'id1';
    fixture.detectChanges();

    expect(component.drawings).toEqual(drawingList);
  });

  it('clearDrawingSearch should set and call filterDrawings function', () => {
    component.drawingSearchText = '';
    const searchSpy = spyOn(component, 'filterDrawings');

    component.clearDrawingSearch();

    expect(component.drawingSearchText).toEqual('');
    expect(searchSpy).toHaveBeenCalledWith('');
  });

  it('onCloseDrawingSelect should set and call filterDrawings function', () => {
    component.drawingSearchText = '';
    const searchSpy = spyOn(component, 'filterDrawings');

    component.onCloseDrawingSelect();

    expect(component.drawingSearchText).toEqual('');
    expect(searchSpy).toHaveBeenCalledWith('');
  });

  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawingIdChange', () => {
      component.drawings = [
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
      ];
      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingIdChange, 'emit');
      const expected = { id: 'id2', name: 'abc' };
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).toHaveBeenCalledWith('id2');
    });

    it('should emit the drawingSelectionChanged', () => {
      component.drawings = [
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
      ];
      const drawingSelectionChangedSpy = spyOn(component.drawingSelectionChanged, 'emit');

      const expected = { id: 'id2', name: 'abc' };
      component.onSelectedDrawingChanged(expected);

      expect(drawingSelectionChangedSpy).toHaveBeenCalledWith(expected);
    });

    it('should set selectedDrawingId', () => {
      component.drawings = [
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
      ];
      const expected = { id: 'id2', name: 'abc' };
      component.onSelectedDrawingChanged(expected);

      expect(component.selectedDrawingId).toEqual('id2');
    });
  });

  describe('handleDrawingSearch()', () => {
    it('should set drawingSearchText and call filterDrawings function', () => {
      component.drawingSearchText = '';
      const searchSpy = spyOn(component, 'filterDrawings');
      const expected = 'search123';

      component.handleDrawingSearch(expected);

      expect(component.drawingSearchText).toEqual(expected);
      expect(searchSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('filterDrawings()', () => {
    it('should show filtered list', () => {
      component.allDrawings = drawingList;
      const expected = 'ABC';
      component.handleDrawingSearch(expected);

      expect(component.drawings).toEqual([
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
      ]);
    });

    it('should show no items in the list when no matches found', () => {
      component.allDrawings = drawingList;
      const expected = 'id10';
      component.handleDrawingSearch(expected);

      expect(component.drawings).toEqual([]);
    });

    it('should show no items if drawings are empty', () => {
      component.allDrawings = [];
      const expected = 'abc';
      component.handleDrawingSearch(expected);

      expect(component.drawings).toEqual([]);
    });
  });

  describe('ngOnChanges', () => {
    it('should update selectedDrawing id selectedDrawingId is found in the list of drawings', () => {
      const drawings: Drawing[] = [
        { id: '1', name: 'Drawing 1' } as Drawing,
        { id: '2', name: 'Drawing 2' } as Drawing,
      ];
      component.allDrawings = drawings;

      const changes: SimpleChanges = {
        selectedDrawingId: new SimpleChange(null, '2', false),
      };

      component.ngOnChanges(changes);

      expect(component.selectedDrawing).toEqual({ id: '2', name: 'Drawing 2' });
    });

    it('should handle selectedDrawingId that is not found in the list of drawings for multiple values case', () => {
      const drawings: Drawing[] = [
        { id: '1', name: 'Drawing 1' } as Drawing,
        { id: '2', name: 'Drawing 2' } as Drawing,
      ];
      component.allDrawings = drawings;

      const changes: SimpleChanges = {
        selectedDrawingId: new SimpleChange(null, 'multiple values', false),
      };

      component.ngOnChanges(changes);

      expect(component.selectedDrawing).toEqual({ name: 'multiple values' } as Drawing);
    });
  });
});
