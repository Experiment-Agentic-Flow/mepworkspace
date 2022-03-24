import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ProfitAiComponent } from './profit-ai.component';
import { EstimateRequest } from './models/estimate-request';
import { InterpreterMode } from './models/interpreter-mode';
import accubidAnywhereAllFieldsArray from '../../../src/assets/testing/accubid-anywhere-all-fields-array';
import { AccubidAnywhereService } from './services/accubid-anywhere.service';
import accubidAnywhereAllFieldsPayload from '../../../src/assets/testing/accubid-anywhere-all-fields-payload';
import { EmbedReportViewModel } from '../models/embed-report-view-model';
import { ProfitEstimationService } from './services/profit-estimation.service';
import { ReportsService } from '../services/reports.service';
import { StateService } from '../services/state.service';
import { BsModalRef, ModalModule } from 'ngx-bootstrap/modal';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { MockReportsService } from '../../../src/testing/mocks/mock-reports.service';
import { NgxCsvParser } from 'ngx-csv-parser';
import { ModalService } from '../services/modal.service';
import { MockModalService } from '../../../src/testing/mocks/mock-modal.service';
import { MockProfitEstimationService } from '../../../src/testing/mocks/mock-profit-estimation.service';
import { MockFactory } from '../../../src/testing/mock-factory';
import { of } from 'rxjs';

describe('ProfitAiComponent', () => {
  let component: ProfitAiComponent;
  let fixture: ComponentFixture<ProfitAiComponent>;

  const getAccubidClassicArray = () => {
    const array = [
      'Job Name',
      'Job Number',
      'Job Path',
      'Job Category',
      'Estimator',
      'Telephone',
      'Cellphone',
      'Fax',
      'Email',
      'Bid Due Date',
      'JA Number',
      'JA Site Name',
      'JA Address 1',
      'JA Address 2',
      'JA City',
      'JA State',
      'JA Country',
      'JA Zip',
      'JA Telephone',
      'JA Cellphone',
      'JA Fax',
      'JA Contact',
      'JA Email',
      'CA Number',
      'CA Site Name',
      'CA Address 1',
      'CA Address 2',
      'CA City',
      'CA State',
      'CA Country',
      'CA Zip',
      'CA Telephone',
      'CA Cellphone',
      'CA Fax',
      'CA Contact',
      'CA Email',
      'Starting Date',
      'Completion Date',
      'Duration',
    ];
    return array;
  };

  const getAccubidAnywhereArray = () => {
    const array = [
      'Info',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
    ];
    return array;
  };

  const getUnknownSourceArray = () => ['abc'];

  const mockAnywhereService = {
    parseAccubidAnywhereUpload: () => accubidAnywhereAllFieldsPayload,
    getEstimateRequest: () => new EstimateRequest(),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [ProfitAiComponent],
        providers: [
          { provide: StateService, useClass: MockStateService },
          { provide: AccubidAnywhereService, useValue: mockAnywhereService },
          { provide: ReportsService, useClass: MockReportsService },
          { provide: NgxCsvParser, useClass: NgxCsvParser },
          { provide: ProfitEstimationService, useClass: MockProfitEstimationService },
          { provide: ModalService, useClass: MockModalService },
        ],
        imports: [ModalModule.forRoot(), TabsModule.forRoot()],
      }).compileComponents();

      fixture = TestBed.createComponent(ProfitAiComponent);
      component = fixture.componentInstance;
      component.user = MockFactory.getMockUserInternal();
      fixture.detectChanges();
    })
  );

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return InterpreterMode.unknown calling getInterpreterMode() with an unknown array source', () => {
    const array = getUnknownSourceArray();
    const result = component.getInterpreterMode(array);
    expect(result).toEqual(InterpreterMode.unknown);
  });

  it('should return InterpreterMode.accubidAnywhere calling getInterpreterMode() with an accubidAnywhere source', () => {
    const array = getAccubidAnywhereArray();
    const result = component.getInterpreterMode(array);
    expect(result).toEqual(InterpreterMode.accubidAnywhere);
  });

  it('should return InterpreterMode.accubidClassic calling getInterpreterMode() with an getAccubidClassicArray source', () => {
    const array = getAccubidClassicArray();
    const result = component.getInterpreterMode(array);
    expect(result).toEqual(InterpreterMode.accubidClassic);
  });

  it('should call the appropriate method when calling handleUpload() with an unknown array source', () => {
    const array = [];
    array.push(getUnknownSourceArray());
    const handleUnknownUploadSpy = spyOn(component, 'handleUnknownUpload');
    component.handleUpload(array);
    expect(component.interpreterMode).toEqual(InterpreterMode.unknown);
    expect(handleUnknownUploadSpy).toHaveBeenCalled();
  });

  it('should call the appropriate method when calling handleUpload() with an accubidClassic source', () => {
    const array = [];
    array.push(getAccubidClassicArray());
    const handleClassicUploadSpy = spyOn(component, 'handleAccubidClassicUpload');
    component.handleUpload(array);
    expect(component.interpreterMode).toEqual(InterpreterMode.accubidClassic);
    expect(handleClassicUploadSpy).toHaveBeenCalled();
  });

  it('should call the appropriate method when calling handleUpload() with an accubidAnywhere source', () => {
    const array = accubidAnywhereAllFieldsArray;
    component.handleUpload(array);
    expect(component.interpreterMode).toEqual(InterpreterMode.accubidAnywhere);
  });

  it('should result in isBusy equalling false after errors are handled when calling sendEstimate with no files', () => {
    component.fileImportInput = {
      nativeElement: {
        files: [],
      },
    };
    component.sendEstimate();
    expect(component.isBusy).toEqual(false);
  });

  it('should result in isBusy equalling false after errors are handled when calling sendEstimate with a non-Accubid file', () => {
    component.fileImportInput = {
      nativeElement: {
        files: [],
      },
    };
    const mockFile = jasmine.createSpyObj('File', ['readFile']);
    component.fileImportInput.nativeElement.files.push(mockFile);
    component.sendEstimate();
    expect(component.isBusy).toEqual(false);
  });

  it('should unsubscribe from all subscriptions when calling ngOnDestroy', () => {
    component.fileImportInput = {
      nativeElement: {
        files: [],
      },
    };
    const mockFile = jasmine.createSpyObj('File', ['readFile']);
    component.fileImportInput.nativeElement.files.push(mockFile);
    component.sendEstimate();
    component.ngOnDestroy();
    component.subscriptions.forEach((s) => {
      expect(s.closed).toEqual(true);
    });
  });

  it('should add a subscription when calling embedProfitAiReport', () => {
    const subscriptionCount = component.subscriptions.length;
    component.embedProfitAiReport();
    expect(component.subscriptions.length).toEqual(subscriptionCount + 1);
  });

  it('should set powerBiEmbed when calling embedPowerBiReport', () => {
    const mockEmbedReport = new EmbedReportViewModel();
    component.embedPowerBiReport(mockEmbedReport);
    expect(component.powerBiEmbed).toBeTruthy();
  });

  it('should set isBusy to false after calling postEstimate', () => {
    component.postEstimate({
      estimatedCost: 0,
      estimatedLaborCost: 0,
      estimatedMaterialCost: 0,
      jobLocation: 'TN',
      jobDescription: 'description',
      contractAmt: 0,
      customerId: 123456,
      startDate: '1973-02-11',
    } as EstimateRequest);
    expect(component.isBusy).toEqual(false);
  });

  it('should empty feedback when calling startOver', () => {
    component.startOver();
    expect(component.feedback).toEqual('');
  });

  it('should toggle showPowerBiReport when calling toggleShowPowerBiReport', () => {
    const showPowerBiReport = component.showPowerBiReport;
    component.toggleShowPowerBiReport();
    expect(component.showPowerBiReport).toEqual(!showPowerBiReport);
  });

  it('should set showPowerBiReport to true when calling embedPowerBiReport', () => {
    const mockEmbedReport = new EmbedReportViewModel();
    component.embedPowerBiReport(mockEmbedReport);
    expect(component.showPowerBiReport).toEqual(true);
  });

  it('should call embedProfitAiReport when calling setTokenExpirationListener', () => {
    const spy = spyOn(component, 'embedProfitAiReport');
    const stringDate = '2011-02-11';
    component.setTokenExpirationListener(stringDate);
    expect(spy).toHaveBeenCalled();
  });

  it('should call reportService.printProfitAiReport when calling printReport', () => {
    const mock = TestBed.inject(ReportsService);
    const spy = spyOn(mock, 'printProfitAiReport');
    component.printReport();
    expect(spy).toHaveBeenCalled();
  });

  it('should call embedProfitAiHistoryReport when calling viewHistory', () => {
    const spy = spyOn(component, 'embedProfitAiHistoryReport');
    component.viewHistory();
    expect(spy).toHaveBeenCalled();
  });

  // it('should call estimateRequestService.doesHaveMissingFields when calling handleUnknownUpload with an invalid file', () => {
  //   const mock = TestBed.inject(EstimateRequestService);
  //   const file = new File([''], 'filename', { type: 'text/html' });
  //   const spy = spyOn(mock, 'doesHaveMissingFields').and.returnValue(true);
  //   component.handleUnknownUpload(file);
  //   expect(spy).toHaveBeenCalled();
  // });

  it('should call reportsService.getProfitAiHistoryReport when calling embedProfitAiHistoryReport', () => {
    const spy = spyOn(component.reportsService, 'getProfitAiHistoryReport').and.returnValue(
      of(new EmbedReportViewModel())
    );
    component.embedProfitAiHistoryReport();
    expect(spy).toHaveBeenCalled();
  });

  it('should call modalService.show when calling openValidator', () => {
    const mock = {
      content: {
        initForm: () => {},
      },
    } as BsModalRef;
    mock.content.closeEvent = of({});
    mock.content.validationEvent = of({});

    const spy = spyOn(component.modalService, 'show').and.returnValue(mock);
    component.openValidator(new EstimateRequest());
    expect(spy).toHaveBeenCalled();
  });
});
