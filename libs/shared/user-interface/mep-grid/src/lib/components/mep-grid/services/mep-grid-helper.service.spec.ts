import { TestBed } from '@angular/core/testing';

import { MEPGridHelperService } from './mep-grid-helper.service';

describe('MEPGridHelperService', () => {
  let service: MEPGridHelperService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MEPGridHelperService
      ],
    });
    service = TestBed.inject(MEPGridHelperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should apply given template into the no data span from inside dxGrid', () => {
    const mockViewContainerRef = jasmine.createSpyObj('ViewContainerRef', ['createEmbeddedView']);
    const mockTemplateRef = jasmine.createSpyObj('TemplateRef', ['']);
    const mockGrid = {
      element: () => {
        const grid = document.createElement('div');
        const noDataSpan = document.createElement('span');
        noDataSpan.className = 'dx-datagrid-nodata';
        grid.appendChild(noDataSpan);
        document.body.appendChild(grid);
        return grid;
      },
    } as any;

    const templateView = document.createElement('div');
    templateView.innerHTML = '<p>Template content</p>';

    mockViewContainerRef.createEmbeddedView.and.returnValue({ rootNodes: [templateView] });

    service.replaceNoDataElement(mockGrid, mockViewContainerRef, mockTemplateRef);

    const noDataSpan = document.body.querySelector('.dx-datagrid-nodata');
    expect(noDataSpan.textContent).toEqual("Template content");
  });
});
