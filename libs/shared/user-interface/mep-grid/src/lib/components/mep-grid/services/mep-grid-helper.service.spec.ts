import { TestBed } from '@angular/core/testing';

import { MEPGridHelperService } from './mep-grid-helper.service';
import { TemplateRef, ViewContainerRef } from '@angular/core';

describe('MEPGridHelperService', () => {
  let service: MEPGridHelperService;

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [MEPGridHelperService],
    });
    service = TestBed.inject(MEPGridHelperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should apply given template into the no data span from inside dxGrid', () => {
    const createEmbeddedViewMock = jest.fn();
    const mockViewContainerRef: ViewContainerRef = {
      createEmbeddedView: createEmbeddedViewMock,
      element: null,
      injector: null,
      parentInjector: null,
      clear: jest.fn(),
      get: jest.fn(),
      insert: jest.fn(),
      move: jest.fn(),
      indexOf: jest.fn(),
      remove: jest.fn(),
      detach: jest.fn(),
      length: 0,
    } as unknown as ViewContainerRef;
    const mockTemplateRef = {} as TemplateRef<any>;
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

    createEmbeddedViewMock.mockReturnValue({ rootNodes: [templateView] });

    service.replaceNoDataElement(mockGrid, mockViewContainerRef, mockTemplateRef);

    const noDataSpan = document.body.querySelector('.dx-datagrid-nodata');
    expect(noDataSpan.textContent).toEqual('Template content');
  });
});
