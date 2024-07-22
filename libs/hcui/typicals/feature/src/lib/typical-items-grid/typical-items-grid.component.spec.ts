import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalItemsGridComponent } from './typical-items-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';

describe('TypicalItemsGridComponent', () => {
  let component: TypicalItemsGridComponent;
  let fixture: ComponentFixture<TypicalItemsGridComponent>;

  beforeEach(async () => {
    const columnDefinitionsStub = {
      laborUnit: {},
      pricePerUnit: {},
      priceUnit: {},
      workBreakdownExtendedColumns: [],
    };

    const getMockGridOptions = () => {
      return {
        editing: {
          mode: undefined,
        },
        scrolling: {
          showScrollbar: undefined,
        },
        selection: {
          showRowSelector: undefined,
        },
        filterRow: {
          showOperationChooser: undefined,
        },
        paging: {
          pageSize: undefined,
        },
        onContentReady: undefined,
        onEditorPreparing: undefined,
        onOptionChanged: undefined,
        onSelectionChanged: undefined,
        columns: [
          {
            dataField: 'catalogNumber',
          },
          {
            dataField: 'itemDescription',
          },
        ],
        stateStoring: { storageKey: '' },
        dataSource: [
          { id: '1', name: 'dummy1' },
          { id: '2', name: 'dummy2' },
        ],
      };
    };

    const gridConfigStub = {
      getGridOptions() {
        return getMockGridOptions();
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        TypicalItemsGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers:[
        { provide: TypicalItemsGridColumnDefinition, useFactory: () => { columnDefinitionsStub } },
        { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
      ]
    })
    .overrideComponent(TypicalItemsGridComponent, {
      set: {
        providers: [
          { provide: TypicalItemsGridColumnDefinition, useValue: columnDefinitionsStub },
          { provide: TypicalItemsGridConfig, useValue: gridConfigStub },
        ],
      },
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
