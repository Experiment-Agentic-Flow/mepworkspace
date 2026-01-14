import { TestBed } from '@angular/core/testing';
import { SchedulesApiService } from './schedules-api.service';
import { SchedulesFacade } from '../+state/schedules.facade';
import { MockService } from 'ng-mocks';

describe('SchedulesApiService', () => {
  let service: SchedulesApiService;
  let schedulesFacade: SchedulesFacade;

  schedulesFacade = MockService(SchedulesFacade);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SchedulesApiService,
        { provide: SchedulesFacade, useValue: schedulesFacade },
      ],
    });
    service = TestBed.inject(SchedulesApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should delete all schedules', () => {
    jest.spyOn(schedulesFacade, 'deleteAllSchedules');

    service.deleteAllSchedules();

    expect(schedulesFacade.deleteAllSchedules).toHaveBeenCalled();
  });

  it('should create AiDesignations And ContentList', () => {
    jest.spyOn(schedulesFacade, 'createAiDesignationsAndContentList');

    service.createAiDesignationsAndContentList(
      'estimateId',
      'listCategories',
      [{
        designations: [{ id: '123' }],
        contentList: <any>{ id: 'contentListId' },
        drawingId: 'drawingId'
      }]
    );

    expect(schedulesFacade.createAiDesignationsAndContentList).toHaveBeenCalledWith(
      'estimateId',
      'listCategories',
      [{
        designations: [{ id: '123' }],
        contentList: <any>{ id: 'contentListId' },
        drawingId: 'drawingId'
      }]
    );
  });

  it('should toggle the ai schedules preview panel', () => {
    jest.spyOn(schedulesFacade, 'onShowHideAISChedulesPreviewPanelClicked');

    service.onShowHideAISChedulesPreviewPanelClicked();

    expect(schedulesFacade.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
  });

  it('should call scheduleDrawingSelected on the facade', () => {
    jest.spyOn(schedulesFacade, 'scheduleDrawingSelected');

    service.scheduleDrawingSelected({ id: 'drawing1' } as any);

    expect(schedulesFacade.scheduleDrawingSelected).toHaveBeenCalledWith({ id: 'drawing1' } as any);
  });
});
