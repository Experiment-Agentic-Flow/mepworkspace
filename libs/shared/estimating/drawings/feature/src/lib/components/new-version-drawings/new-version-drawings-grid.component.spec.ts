import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NewVersionDrawingsGridComponent } from './new-version-drawings-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { CellHoverChangedEvent, FocusedRowChangedEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';

describe('NewVersionDrawingsGridComponent', () => {
  let component: NewVersionDrawingsGridComponent;
  let fixture: ComponentFixture<NewVersionDrawingsGridComponent>;
  let drawings: ExtendedDrawing[];

  const newVersionDrawingsGridConfigMock = {
    getGridOptions() {
      return {
        keyExpr: '',
        showColumnLines: true,
        sorting: {
          mode: 'single',
        },
        editing: {
          allowUpdating: true,
        },
        scrolling: {
          showScrollbar: '',
          mode: '',
        },
        selection: {
          mode: '',
          showRowSelector : false,
        },
        toolbarOptions: {
          visible : false,
          items: [],
        },
        searchPanel : {
          visible : false,
          placeHolder: '',
        },
        selectedRowKeys: [],
        hoverStateEnabled: false,
        showColumnHeaders: true,
       };
    },
  };

  const partialExpectedGridOptions = {
    editing: {
      allowUpdating: false,
    },
    keyExpr: 'id',
    selection: {
      mode: 'single',
      showRowSelector : true,
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    selectedRowKeys: [],
    hoverStateEnabled: true,
    showColumnLines: false,
    showColumnHeaders: false,
    toolbarOptions: {
      visible : true,
      items: [],
    },
  };

  beforeEach(async () => {
    drawings = [
      { id: '1', name: 'drawing1', showLinkButton: false } as ExtendedDrawing, 
      { id: '2', name: 'drawing2', showLinkButton: false } as ExtendedDrawing
    ];

    await TestBed.configureTestingModule({
      declarations: [
        NewVersionDrawingsGridComponent,
        MockComponent(MEPGridComponent),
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
        { provide: NewVersionDrawingsGridConfig, useFactory: () => newVersionDrawingsGridConfigMock },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(NewVersionDrawingsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOninit', () => {
    it('should configure the grid options', () => {
      createComponent();

      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });
  });
 
  describe('ngOnChanges', () => {
    it('should apply the changes', () => {
      let changes: SimpleChanges = {};
      changes.drawings = new SimpleChange(undefined, drawings, false);
      changes.allowLinking = new SimpleChange(undefined, true, false);
      createComponent();
      component.drawings = drawings;
      component.focusedRow = drawings[0];
      component.hoveredRow = drawings[1];
      component.ngOnChanges(changes);

      expect(component.gridOptions.dataSource).toEqual(drawings);
    });
  });

  describe('onCellHoverChanged', () => {
    it('should leave', () => {
      let event = {eventType: 'mouseout'} as CellHoverChangedEvent;

      createComponent();
      component.drawings = drawings;
      component.hoveredRow = drawings[1];
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBeUndefined();
    });

    it('should enter', () => {
      let event = {eventType: 'mouseover', data: drawings[1]} as CellHoverChangedEvent;

      createComponent();
      component.drawings = drawings;
      component.hoveredRow = undefined;
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBe(drawings[1]);
      expect(component.hoveredRow.showLinkButton).toBeFalsy();

      component.allowLinking = true;
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBe(drawings[1]);
      expect(component.hoveredRow.showLinkButton).toBe(true);
    });    

  });

  describe('focus', () => {
    it('should onSelectionChanged', () => {
      let event = { selectedRowsData: [ drawings[1] ] } as SelectionChangedEvent;

      createComponent();
      spyOn(component, 'updateFocusRow');
      component.onSelectionChanged(event);

      expect(component.updateFocusRow).toHaveBeenCalled();
    });

    it('should onFocusedRowChanged', () => {
      let event = { row: { data: drawings[1]} } as FocusedRowChangedEvent;

      createComponent();
      spyOn(component, 'updateFocusRow');
      component.onFocusedRowChanged(event);

      expect(component.updateFocusRow).toHaveBeenCalled();
    });
        
    it('should updateFocusRow', () => {
      createComponent();
      component.focusedRow = drawings[0];
      component.updateFocusRow(undefined);

      expect(component.focusedRow).toBe(drawings[0]);

      component.focusedRow.showLinkButton = true;
      component.updateFocusRow(drawings[1]);
      
      expect(component.focusedRow).toBe(drawings[1]);
      expect(component.focusedRow.showLinkButton).toBe(false);

      component.allowLinking = true;
      component.updateFocusRow(drawings[0]);
      expect(component.focusedRow).toBe(drawings[0]);
      expect(component.focusedRow.showLinkButton).toBe(true);      
    });        
  });

  describe('onLinkDrawingsClicked', () => {
    it('should onLinkDrawingsClicked', () => {

      createComponent();
      spyOn(component.drawingLinkClicked, 'emit');
      component.onLinkDrawingsClicked(drawings[0]);

      expect(component.drawingLinkClicked.emit).toHaveBeenCalled();
    });
  });
});
