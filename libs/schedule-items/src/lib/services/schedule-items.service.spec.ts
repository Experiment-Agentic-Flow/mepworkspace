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

  describe('Load Unassigned Schedule Items', () => {
    it('should emit a list of unassigned schedule items for the specified estimate when successfully fetched from the API endpoint', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.loadUnassignedScheduleItems('estimate-id').subscribe();

      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/listscheduletakeofflists/estimate-id');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Load Schedule Items', () => {
    it('should emit a list of items for the specified estimate when successfully fetched from the API endpoint', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.loadScheduleItems('estimate-id').subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/listscheduleitems/estimate-id');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Load Schedule Item Types', () => {
    it('should emit a list of types for the specified estimate when successfully fetched from the API endpoint', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.loadScheduleItemTypes('estimate-id').subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/listscheduleitemtypes/estimate-id');
      expect(req.request.method).toEqual('GET');
    });
  });
  
  describe('Add Schedule Item', ()=> {
    it('should make a request to the correct correct API endpoint with the new item to be saved', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.addScheduleItem(<any>{ id: 'scheduleitem-id' }).subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/addscheduleitem');
      expect(req.request.body).toEqual({ id: 'scheduleitem-id' });
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Save Schedule Item', ()=> {
    it('should make a request to the correct correct API endpoint with the item to be saved', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.saveScheduleItem(<any>{ id: 'scheduleitem-id' }).subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/editscheduleitem');
      expect(req.request.body).toEqual({ id: 'scheduleitem-id' });
      expect(req.request.method).toEqual('PUT');
    });
  });

  describe('Save Schedule Item Type', ()=> {
    it('should make a request to the correct API endpoint with the item type to be saved', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
  
      subject.saveScheduleItemType(<any>{ id: 'schedule-item-type-id', name: 'item-type' }).subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/addscheduleitemtype');
      expect(req.request.body).toEqual({ id: 'schedule-item-type-id', name: 'item-type' });
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Delete Schedule Item', ()=> {
    it('should make a request to the correct correct API endpoint with the item id to be deleted', () => {
      const config: ScheduleItemsConfig = TestBed.get(ScheduleItemsConfig);
      config.scheduleItemsURI = 'http://scheduleitem.service/scheduleitem';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      //devnote: id and itemTypeId are params
      subject.deleteScheduleItem('scheduleitem-id', '123').subscribe();
  
      const req = httpTestingController.expectOne('http://scheduleitem.service/scheduleitem/deletescheduleitem/scheduleitem-id/123');
      expect(req.request.method).toEqual('DELETE');
    });
  });
});