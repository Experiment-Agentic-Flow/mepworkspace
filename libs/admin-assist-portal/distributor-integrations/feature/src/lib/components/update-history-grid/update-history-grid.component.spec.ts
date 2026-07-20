import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateHistoryGridComponent } from './update-history-grid.component';
import { UpdateHistoryGridColumnDefinition } from './configuration/update-history-grid-column-definition';
import { UpdateHistoryGridConfig } from './configuration/update-history-grid-config';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('UpdateHistoryGridComponent', () => {
  let mockGridConfig: any;
  let component: UpdateHistoryGridComponent;
  let fixture: ComponentFixture<UpdateHistoryGridComponent>;

  beforeEach(async () => {
    mockGridConfig = {
      getGridOptions: jest.fn().mockReturnValue({
        stateStoring: { storageKey: 'test-storage-key' },
        columns: [],
      }),
    };

    await TestBed.configureTestingModule({
      declarations: [UpdateHistoryGridComponent],
      providers: [],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(UpdateHistoryGridComponent, {
        set: {
          providers: [
            { provide: UpdateHistoryGridConfig, useValue: mockGridConfig },
            { provide: UpdateHistoryGridColumnDefinition, useValue: {} },
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(UpdateHistoryGridComponent);
    component = fixture.componentInstance;
  });

  it('component should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should setup grid options when component is initialized', () => {
    const setupSpy = jest.spyOn(component, 'setupGridOptions');

    fixture.detectChanges();

    expect(setupSpy).toHaveBeenCalled();
    expect(mockGridConfig.getGridOptions).toHaveBeenCalled();
  });

  it('should set grid options data source to activities input', () => {
    const testActivities = [{ activityId: 1, action: 'Test Activity' }] as any[];
    component.activities = testActivities;

    component.setupGridOptions();

    expect(component.gridOptions.dataSource).toEqual(testActivities);
  });
});
