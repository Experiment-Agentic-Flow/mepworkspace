import { Catalog, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { MEPGridComponent } from '../mep-grid/mep-grid.component';
import { AssemblyDetailsComponent } from './assembly-details.component';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { using } from 'jasmine-test-cases';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;

  const assemblyItemsGridConfigurationStub = <AssemblyItemsGridDefinition>{
    itemDescription: { dataField: 'itemDescription' },
    quantity: { dataField: 'quantity' },
    total: { dataField: 'total' },
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [AssemblyDetailsComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: AssemblyItemsGridDefinition, useFactory: () => assemblyItemsGridConfigurationStub }],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set grid columns on ctor', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.columns).toBeTruthy();
    expect(component.gridOptions.columns.length).toBe(3);
    expect(component.gridOptions.columns[0].dataField).toEqual('itemDescription');
    expect(component.gridOptions.columns[1].dataField).toEqual('quantity');
    expect(component.gridOptions.columns[2].dataField).toEqual('total');
  });

  it('should configure gridOptions on ctor', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.noDataText).toEqual('No assembly items found');
    expect(component.gridOptions.keyExpr).toEqual('itemId');
  });

  it('ngOnChanges should set the gridOptions dataSource', () => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.assemblyItems).toBeUndefined();

    const inputAssemblyItems = [
      <ContentItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test1',
        quantity: 1,
      },
      <ContentItem>{
        catalog: Catalog.Assemblies,
        itemDescription: 'test2',
        quantity: 2,
      },
    ];
    const newChanges: SimpleChanges = {
      assemblyItems: {
        currentValue: inputAssemblyItems,
        firstChange: null,
        previousValue: undefined,
        isFirstChange: () => false,
      },
    };

    component.ngOnChanges(newChanges);

    expect(component.gridOptions.dataSource).toEqual(inputAssemblyItems);
  });

  using
    .cases([undefined], [{ assemblyItems: undefined }])
    .it('ngOnChanges should not set the gridOptions dataSource when "changes" is not defined', (changes) => {
      fixture = TestBed.createComponent(AssemblyDetailsComponent);
      component = fixture.componentInstance;
      component.assemblyItems = undefined;
      fixture.detectChanges();

      component.ngOnChanges(changes);

      expect(component.gridOptions.dataSource).toBeUndefined();
      expect(component.assemblyItems).toBeUndefined();
    });
});
