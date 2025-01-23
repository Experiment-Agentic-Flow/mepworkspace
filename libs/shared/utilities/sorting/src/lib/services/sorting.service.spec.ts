import { TestBed } from '@angular/core/testing';

import { SortingService } from './sorting.service';

describe('SortingService', () => {
  let service: SortingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SortingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // it('should sort the tags by node name alphabetically and logically', () => {
  //   const data = [
  //     { id: '1', nodeName: 'test' },
  //     { id: '2', nodeName: 'Test' },
  //     { id: '3', nodeName: 'test 12' },
  //     { id: '4', nodeName: 'a     b    c    f' },
  //     { id: '5', nodeName: 'test 14' },
  //     { id: '6', nodeName: 'test 1' },
  //     { id: '7', nodeName: 'a  b    c    d  e' },
  //   ];

  //   const expectedData = [
  //     { id: '7', nodeName: 'a  b    c    d  e' },
  //     { id: '4', nodeName: 'a     b    c    f' },
  //     { id: '1', nodeName: 'test' },
  //     { id: '2', nodeName: 'Test' },
  //     { id: '6', nodeName: 'test 1' },
  //     { id: '3', nodeName: 'test 12' },
  //     { id: '5', nodeName: 'test 14' },
  //   ];

  //   const result = wbsQuery.getFilteredActiveNodes(storeState);

  //   expect(result).toEqual(expectedWbsNodes);
  // });

  // it('should sort alphabetically and put null values at the end of the list', () => {
  //   storeState.workBreakdownStructures.defaultNodeCopies = [];
  //   storeState.workBreakdownStructures.activeNodes = [
  //     { id: '1', nodeName: 'test' } as WbsNode,
  //     { id: '2', nodeName: null } as WbsNode,
  //     { id: '3', nodeName: 'Test' } as WbsNode,
  //     { id: '4', nodeName: 'test 14' } as WbsNode,
  //     { id: '5', nodeName: 'test 1' } as WbsNode,
  //   ];
    
  //   const expectedWbsNodes = [
  //     { id: '1', nodeName: 'test' } as WbsNode,
  //     { id: '3', nodeName: 'Test' } as WbsNode,
  //     { id: '5', nodeName: 'test 1' } as WbsNode,
  //     { id: '4', nodeName: 'test 14' } as WbsNode,
  //     { id: '2', nodeName: null } as WbsNode,
  //   ];

  //   const result = wbsQuery.getFilteredActiveNodes(storeState);

  //   expect(result).toEqual(expectedWbsNodes);
  // });

  // it('should sort alphabetically and put undefined values at the end of the list', () => {
  //   storeState.workBreakdownStructures.defaultNodeCopies = [];
  //   storeState.workBreakdownStructures.activeNodes = [
  //     { id: '1', nodeName: 'test' } as WbsNode,
  //     { id: '2', nodeName: undefined } as WbsNode,
  //     { id: '3', nodeName: 'Test' } as WbsNode,
  //     { id: '4', nodeName: 'test 14' } as WbsNode,
  //     { id: '5', nodeName: 'test 1' } as WbsNode,
  //   ];

  //   const expectedWbsNodes = [
  //     { id: '1', nodeName: 'test' } as WbsNode,
  //     { id: '3', nodeName: 'Test' } as WbsNode,
  //     { id: '5', nodeName: 'test 1' } as WbsNode,
  //     { id: '4', nodeName: 'test 14' } as WbsNode,
  //     { id: '2', nodeName: undefined } as WbsNode,
  //   ];

  //   const result = wbsQuery.getFilteredActiveNodes(storeState);

  //   expect(result).toEqual(expectedWbsNodes);
  // });
});
