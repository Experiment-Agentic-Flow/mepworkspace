import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

import { By } from '@angular/platform-browser';
import { LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsLinkedGridConfig } from './configuration/version-drawings-linked-grid.config';
import { VersionDrawingsLinkedGridComponent } from './version-drawings-linked-grid.component';

describe('VersionDrawingsLinkedGridComponent', () => {
  beforeEach(async () => {
    const gridConfigMock = {
      getGridOptions() {
        return {
          editing: {},
          scrolling: {},
          selection: {},
          columns: [{}],
          toolbarOptions: { visible: true, items: []},
          filterRow: { visible: true },
        };
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],      
      declarations: [VersionDrawingsLinkedGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: VersionDrawingsLinkedGridConfig,
          useFactory: () => gridConfigMock,
        },
      ],
    })
      .overrideComponent(VersionDrawingsLinkedGridComponent, {
        set: {
          providers: [
            {
              provide: VersionDrawingsLinkedGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should assign the grid datasource', () => {
    const fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.selectedRowKeys).toEqual([]);
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<VersionDrawingsLinkedGridComponent>;
    let component: VersionDrawingsLinkedGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should set currentDrawing.id as grid keyExpr', () => {
      expect(mepGrid.gridOptions.keyExpr).toEqual('currentDrawing.id');
    });

    it('should not show column lines', () => {
      expect(mepGrid.gridOptions.showColumnLines).toBeFalsy();
    });

    it('should not allow cell updating', () => {
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should show scroll when hover the grid', () => {
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should enable single selection', () => {
      expect(mepGrid.gridOptions.selection.mode).toEqual('single');
    });
  });

  describe('ngOnChanges', () => {
    let fixture: ComponentFixture<VersionDrawingsLinkedGridComponent>;
    let component: VersionDrawingsLinkedGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should show drawings', () => {
      component.linkedDrawings = [{} as LinkedDrawingItem];
      component.ngOnChanges({ linkedDrawings: { previousValue: [], currentValue: component.linkedDrawings } } as any);

      expect(mepGrid.gridOptions.dataSource).toEqual([{} as LinkedDrawingItem]);
    });
  });
});
