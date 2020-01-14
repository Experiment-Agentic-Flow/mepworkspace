import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ScheduleItemsService } from "./schedule-items.service";
import { ScheduleItemsConfig } from "../config/schedule-items.config";

describe('ScheduleItemsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ScheduleItemsService,
        { provide: ScheduleItemsConfig, useValue: {} }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ScheduleItemsService);
    expect(subject).toBeTruthy();
  });

  it('saveScheduleItem should call httpClient get with correct URL.', () => {
    const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
    config.scheduleItemV2_URI = 'http://scheduleitem.service/scheduleitem';

    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);

    subject.saveScheduleItem(<any>{ id: 'scheduleitem-id' }).subscribe();

    const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/addscheduleitem');
    expect(req.request.body).toEqual({ id: 'scheduleitem-id' });
    expect(req.request.method).toEqual('POST');
  });
});