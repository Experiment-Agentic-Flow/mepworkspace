import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { SearchService } from '@hcworkspace/vendorweb3d/search/feature';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject } from 'rxjs';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { MockService } from 'ng-mocks';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let searchService: SearchService;
  let searchFacade: Vendorweb3dSearchFacade;
  const selectSchedule$ = new Subject<Schedule>();
  const searchServiceStub = {
    loadTreeData: jest.fn(),
    loadSchedule: jest.fn()
  };
  const searchFacadeStub = {
    selectSchedule$: selectSchedule$.asObservable()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      providers: [
        {
          provide: SearchService,
          useFactory: () => MockService(SearchService, searchServiceStub),
        },
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => MockService(Vendorweb3dSearchFacade, searchFacadeStub),
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    searchService = TestBed.inject(SearchService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadTreeData on init', () => {
    expect(searchService.loadTreeData).toHaveBeenCalled();
  });

  it('should call loadSchedule when selectSchedule$ emits', () => {
    const schedule: Schedule = { id: 'test-id' } as Schedule;
    selectSchedule$.next(schedule);

    expect(searchService.loadSchedule).toHaveBeenCalledWith('test-id');
  });

  it('should unsubscribe from selectSchedule$ on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
