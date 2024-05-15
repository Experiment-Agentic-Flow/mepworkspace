import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReportService } from '../../services/report.service';
import { ReportsComponent } from './reports.component';
import { MockService } from 'ng-mocks';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let reportService: ReportService;

  beforeEach(() => {
    reportService = MockService(ReportService);
    TestBed.configureTestingModule({
      providers: [
        ReportsComponent,
        { provide: ReportService, useValue: reportService },
      ],
    });
    component = TestBed.inject(ReportsComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should have correct report configuration', () => {
    const expectedConfig = {
      type: 'report',
      embedUrl: '',
      tokenType: 1,
      accessToken: '',
      settings: undefined,
      id: ''
    };

    expect(component.reportConfig).toEqual(expectedConfig);
  });

  it('should call getEmbedConfig when embedReport is called', () => {
    const response = {
      EmbedToken: { Token: 'token' },
      Id: 'id',
      EmbedUrl: 'url',
    };
    jest.spyOn(reportService, 'getEmbedConfig').mockReturnValue(of(response));

    component.embedReport();

    expect(reportService.getEmbedConfig).toHaveBeenCalledWith('https://playgroundbe-bck-1.azurewebsites.net/Reports/InsightToActionReport');
    expect(component.reportConfig).toEqual({
      accessToken: 'token',
      id: 'id',
      embedUrl: 'url',
      tokenType: 1,
      settings: undefined,
      type: 'report',
    });
  });

  it('should update reportConfig when ngOnInit is called', () => {
    const response = {
      EmbedToken: { Token: 'token' },
      Id: 'id',
      EmbedUrl: 'url',
    };
    jest.spyOn(reportService, 'getEmbedConfig').mockReturnValue(of(response));

    component.ngOnInit();

    expect(reportService.getEmbedConfig).toHaveBeenCalledWith('https://playgroundbe-bck-1.azurewebsites.net/Reports/InsightToActionReport');
    expect(component.reportConfig).toEqual({
      type: 'report',
      embedUrl: 'url',
      tokenType: 1,
      accessToken: 'token',
      settings: undefined,
      id: 'id'
    });
  });

  it('should handle "loaded" event', () => {
    const mockReport = { setComponentTitle: jest.fn() };
    component.reportObj = { getReport: () => mockReport } as any;

    const loadedHandler = component.eventHandlersMap.get('loaded');
    loadedHandler();

    expect(mockReport.setComponentTitle).toHaveBeenCalledWith('Embedded report');
  });

  it('should handle "error" event', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => { });
    const mockEvent = { detail: 'error detail' } as any;

    const errorHandler = component.eventHandlersMap.get('error');
    errorHandler(mockEvent);
    expect(consoleErrorSpy).toHaveBeenCalledWith('error detail');
  });

});
