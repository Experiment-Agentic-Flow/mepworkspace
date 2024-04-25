import { TestBed } from '@angular/core/testing';
import { CommonModule, APP_BASE_HREF } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from "@angular/router/testing";
import { BreadcrumbService } from './breadcrumb.service';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('BreadcrumbService', () => {
  let service: BreadcrumbService;
  let activatedRouteMock: ActivatedRoute;

  beforeEach( async () => {

    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterTestingModule],
      providers: [
        BreadcrumbService,
        { provider: ActivatedRoute, useValue: MockService(ActivatedRoute)},
        { provide: APP_BASE_HREF, useValue: '/' }
      ],
    });

    service = TestBed.inject(BreadcrumbService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
