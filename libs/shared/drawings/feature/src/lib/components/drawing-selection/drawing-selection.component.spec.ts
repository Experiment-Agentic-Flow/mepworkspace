import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingSelectionComponent } from './drawing-selection.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule } from 'ng-mocks';
import { FormsModule } from '@angular/forms';

describe('DrawingSelectionComponent', () => {
  let component: DrawingSelectionComponent;
  let fixture: ComponentFixture<DrawingSelectionComponent>;
  let drawingsFacadeStub: DrawingsFacade;
  const drawingList = [
    { id: 'id1', name: 'ABC' },
    { id: 'id2', name: 'abc' },
    { id: 'id3', name: 'def' },
  ] as any;
  const scalesList = [
    {
      id: 'scale-1',
      name: 'scale 1',
    },
    {
      id: 'scale-2',
      name: 'scale 2',
    },
    {
      id: 'scale-3',
      name: 'scale 3',
    },
  ] as any;

  beforeEach(async () => {
    drawingsFacadeStub = <any>{
      allDrawings$: of([]),
      allScales$: of([]),
    };
    await TestBed.configureTestingModule({
      imports: [FormsModule, MockModule(NgSelectModule), TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [DrawingSelectionComponent],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        {
          provide: StateService,
          useValue: {
            lcFeatures$: of(false),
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
    drawingsFacade.allDrawings$ = of(drawingList);
    drawingsFacade.allScales$ = of(scalesList);
    component.selectedDrawingId = 'id1';
    fixture.detectChanges();
    expect(component.selectedDrawing).toEqual({ id: 'id1', name: 'ABC' });
  });

  it('should show un filtered drawings on initial loading', () => {
    fixture = TestBed.createComponent(DrawingSelectionComponent);
    component = fixture.componentInstance;
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(drawingList);
    drawingsFacade.allScales$ = of(scalesList);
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

    it('should show no-drawing item always on the top', () => {
      component.allDrawings = [
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
        { id: 'id4', name: 'no drawing', order: 1000000 },
      ];
      component.clearDrawingSearch();

      expect(component.drawings[0]).toEqual({ id: 'id4', name: 'no drawing', order: 1000000 });
    });
  });

  describe('getScaleStringById()', () => {
    it('should return the scale name if the given string matches an id in the scales array', () => {
      component.allScales = scalesList;
      expect(component.getScaleStringById('scale-1')).toEqual('scale 1');
      expect(component.getScaleStringById('scale-2')).toEqual('scale 2');
      expect(component.getScaleStringById('scale-3')).toEqual('scale 3');
    });

    it('should return "No Scale" if the given string does not match any id in the scales array', () => {
      component.allScales = scalesList;
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('takeoff.drawingScale.noScale').and.returnValue('No Scale');
      translateSpy.and.callThrough();

      expect(component.getScaleStringById('sclae-4')).toEqual('No Scale');
    });
  });
});
