import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MockService } from 'ng-mocks';

import { BulkEditLoadComponent } from './bulkedit-load.component';
import { BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('BulkEditLoadComponent', () => {
  let component: BulkEditLoadComponent;
  let fixture: ComponentFixture<BulkEditLoadComponent>;
  let bulkEditFacadeMock: BulkEditFacade;
  let mockParamMap: { get: jest.Mock };

  beforeEach(async () => {
    jest.resetAllMocks();

    bulkEditFacadeMock = MockService(BulkEditFacade);
    bulkEditFacadeMock.bulkLoadsSignal = signal([]);
    bulkEditFacadeMock.loadRowOptionsSignal = signal({});
    bulkEditFacadeMock.getBulkLoads = jest.fn();
    bulkEditFacadeMock.getRowLoadOptionsWithCurrentState = jest.fn();

    mockParamMap = { get: jest.fn().mockReturnValue('proj-1') };

    await TestBed.configureTestingModule({
      imports: [BulkEditLoadComponent],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: mockParamMap } } },
        },
      ],
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(BulkEditLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should dispatch getBulkLoads when projectId is present', () => {
      // Arrange
      mockParamMap.get.mockReturnValue('proj-1');

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1');
    });

    it('should NOT dispatch getBulkLoads when projectId is absent', () => {
      // Arrange
      mockParamMap.get.mockReturnValue(null);

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).not.toHaveBeenCalled();
    });
  });
});
