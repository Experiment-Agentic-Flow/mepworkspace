import { TestBed } from '@angular/core/testing';
import { describe, expect, it, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { WpFormDetailsComponent } from './form-details.component';

describe('WpFormDetailsComponent', () => {
  it('should create', () => {
    const workPackagesServiceMock = MockService(WorkPackagesService, {
      getWorkshops: jest.fn(),
      getWorkAreas: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesService, useValue: workPackagesServiceMock }],
    });

    const subject = TestBed.runInInjectionContext(() => new WpFormDetailsComponent());
    expect(subject).toBeTruthy();
  });
});
