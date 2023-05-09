import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssemblyItemsGridComponent } from './assembly-items-grid.component';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { of } from 'rxjs';

describe('AssemblyItemsGridComponent', () => {
  let component: AssemblyItemsGridComponent;
  let fixture: ComponentFixture<AssemblyItemsGridComponent>;

  const assemblyItemsFacadeStub = MockService(AssemblyItemsFacade, {
    assemblyItems$: of(<any>[{ itemId: 1}, { itemId: 2}]),
  });

  const assemblyItemsGridDefinitionStub = <AssemblyItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    sizeString: { dataField: 'size' },
    base: { dataField: 'measureType' },
    howMany: { dataField: 'assemblyItemQuantity' },
    howOften: { dataField: 'assemblyItemFrequency' },
    totalQuantity: { dataField: 'quantity' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AssemblyItemsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: AssemblyItemsFacade, useFactory: () => assemblyItemsFacadeStub },
        {
          provide: AssemblyItemsGridDefinition,
          useFactory: () => assemblyItemsGridDefinitionStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set grid columns', () => {
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(6);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('size');
    expect(component.gridOptions.columns[2].dataField).toEqual('measureType');
    expect(component.gridOptions.columns[3].dataField).toEqual('assemblyItemQuantity');
    expect(component.gridOptions.columns[4].dataField).toEqual('assemblyItemFrequency');
    expect(component.gridOptions.columns[5].dataField).toEqual('quantity');
  });

  it('should configure gridOptions', () => {
    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key) => {
      if (key === 'assembliesTakeoffFeature.assemblyDetails.noItems') {
        return 'No assembly items found.' as any;
      }

      return '' as any;
    });
    fixture = TestBed.createComponent(AssemblyItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.noDataText).toEqual('No assembly items found.');
    expect(component.gridOptions.selection.showRowSelector).toEqual(true);
    expect(component.gridOptions.keyExpr).toEqual('id');
    expect(component.gridOptions.repaintChangesOnly).toEqual(true);
    expect(component.gridOptions.allowColumnReordering).toEqual(false);
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
  });

  describe('onToolbarPreparing', () => {
    it('should set values on the calling event', () => {
      fixture = TestBed.createComponent(AssemblyItemsGridComponent);
      component = fixture.componentInstance;

      const mockEvent = {
        toolbarOptions: { elementAttr: null }
      };

      component.onToolbarPreparing(mockEvent);

      expect(mockEvent.toolbarOptions.elementAttr).toEqual({ id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' })
    });
  });
});
