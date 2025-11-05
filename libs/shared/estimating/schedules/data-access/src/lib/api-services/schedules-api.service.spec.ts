import { TestBed } from '@angular/core/testing';
import { SchedulesApiService } from './schedules-api.service';

describe('SchedulesApiService', () => {
  let service: SchedulesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SchedulesApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load schedules', (done) => {
    service.loadSchedules().subscribe((schedules) => {
      expect(schedules).toEqual([]);
      done();
    });
  });

  it('should get schedule by id', (done) => {
    service.getScheduleById('test-id').subscribe((schedule) => {
      expect(schedule).toBeNull();
      done();
    });
  });
});