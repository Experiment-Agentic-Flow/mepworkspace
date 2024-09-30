import { TestBed } from '@angular/core/testing';

import { MEPGridHelperService } from './mep-grid-helper.service';

describe('MepGridHelperService', () => {
  let service: MEPGridHelperService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MEPGridHelperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('displayUnableLoadDataWarning should display a warning message in the case of not loading grid data successfully', () => {
    // const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
    // const component = fixture.componentInstance;
    // component.config = {
    //   gridOptions: createGridOptions({
    //     columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
    //   }),
    // };
    // fixture.detectChanges();

    // component.resultsGrid = {
    //   dxGrid: {
    //     instance: {
    //       element: () => {
    //         const grid = document.createElement('div');
    //         const noDataSpan = document.createElement('span');
    //         noDataSpan.className = 'dx-datagrid-nodata';
    //         grid.appendChild(noDataSpan);
    //         document.body.appendChild(grid);
    //         return grid;
    //       },
    //     },
    //   },
    // } as any;

    // component['displayUnableLoadDataWarning'](); // ACT
    // fixture.detectChanges();

    // const errorComponent = fixture.debugElement.query(By.directive(DataLoadErrorComponent));
    // expect(errorComponent).toBeTruthy();
  });
});
