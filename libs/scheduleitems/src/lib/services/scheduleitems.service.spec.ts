import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ScheduleItemsService } from "./scheduleitems.service";
import { ScheduleItemConfig } from "../config/scheduleitem.config";

describe('ScheduleItemsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ScheduleItemsService,
        { provide: ScheduleItemConfig, useValue: {} }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ScheduleItemsService);
    expect(subject).toBeTruthy();
  });

  it('saveScheduleItem should call httpClient get with correct URL.', () => {
    const config: ScheduleItemConfig = TestBed.get(ScheduleItemConfig);
    config.scheduleItemV2_URI = 'http://scheduleitem.service';

    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);

    subject.saveScheduleItem(<any>{ id: 'scheduleitem-id' }).subscribe();

    const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/v2');
    expect(req.request.body).toEqual({ id: 'scheduleitem-id' });
    expect(req.request.method).toEqual('POST');
  });
});