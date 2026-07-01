import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridComponent, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule } from 'ng-mocks';
import { VersionDrawingsSelectionGridConfig } from './configuration/version-drawings-selection-grid.config';
import { VersionDrawingsSelectionGridComponent } from './version-drawings-selection-grid.component';

validateDevExtremeLicense();

describe('VersionDrawingsSelectionGridComponent', () => {
  beforeEach(async () => {
    const gridConfigMock = {
      getGridOptions() {
        return {
          editing: {},
          scrolling: {},
          selection: {},
          columns: [{}],
          toolbarOptions: { visible: true, items: [] },
          filterRow: { visible: true },
        };
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        VersionDrawingsSelectionGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: VersionDrawingsSelectionGridConfig,
          useFactory: () => gridConfigMock,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(VersionDrawingsSelectionGridComponent, {
        set: {
          imports: [MockModule(SharedUserInterfaceMepGridModule), TranslocoDirective],
          providers: [
            {
              provide: VersionDrawingsSelectionGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should assign the grid datasource', () => {
    const fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.selectedRowKeys).toEqual([]);
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<VersionDrawingsSelectionGridComponent>;
    let component: VersionDrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should set id as grid keyExpr', () => {
      expect(mepGrid.gridOptions.keyExpr).toEqual('id');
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

    it('should emit an event when grid selection changed', () => {
      jest.spyOn(component.drawingSelected, 'emit');

      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: 'id-1' }] } as any);

      expect(component.drawingSelected.emit).toHaveBeenCalledWith(<any>{ id: 'id-1' });
    });
  });

  describe('ngOnChanges', () => {
    let fixture: ComponentFixture<VersionDrawingsSelectionGridComponent>;
    let component: VersionDrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should show drawings', () => {
      component.drawings = [{} as Drawing];
      component.ngOnChanges({ drawings: { previousValue: [], currentValue: component.drawings } } as any);

      expect(mepGrid.gridOptions.dataSource).toEqual([{} as Drawing]);
    });

    it('should initiallySelected', () => {
      let drawings = [{ id: '1' }, { id: '2' }] as Drawing[];
      jest.spyOn(component, 'selectRow');
      component.drawings = drawings;
      component.initiallySelected = drawings[1];
      component.ngOnChanges({
        initiallySelected: { previousValue: undefined, currentValue: component.initiallySelected },
      } as any);

      expect(component.selectRow).toHaveBeenCalled();
    });
  });
});
