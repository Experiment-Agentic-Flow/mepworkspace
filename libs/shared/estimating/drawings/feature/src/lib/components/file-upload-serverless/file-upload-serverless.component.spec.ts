import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { FileUploadServerlessComponent } from './file-upload-serverless.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AzureSignalRService } from 'libs/shared/drawings/data-access/src/lib/services/azure-signalr.service';
import { Subject } from 'rxjs';
import { HubConnection } from '@microsoft/signalr';
import { Page } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FormsModule } from '@angular/forms';

describe('UploadServerlessComponent', () => {
  let subject: FileUploadServerlessComponent;
  let fixture: ComponentFixture<FileUploadServerlessComponent>;

  const azureSignalRService = {
    initializeHubConnection: () => new Promise<HubConnection>((_) => {}),
    messagesReceived: new Map<string, Subject<any>>(),
    connectTo: (id: string) => {},
    disconnectFrom: (id: string) => {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [FileUploadServerlessComponent],
      providers: [
        { provide: AzureSignalRService, useFactory: () => azureSignalRService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadServerlessComponent);
    subject = fixture.componentInstance;
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 10000;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  describe('onConversionSelected', () => {
    it('should update selected conversion in the onConversionSelected event', () => {
      subject.selectedConversionId.next('dummy');

      const selectedConversionIdSpy = spyOn(subject.selectedConversionId, 'next').and.callThrough();
      const conversionId = 'dummyConversionId';

      subject.onConversionSelected(conversionId);

      expect(selectedConversionIdSpy).toHaveBeenCalledTimes(1);
      expect(subject.selectedConversionId.value).toEqual(conversionId);
    });
  });

  describe('uploadRequest', () => {
    it('should emit the uploadRequest event', () => {
      const uploadRequestEmitSpy = spyOn(subject.requestUpload, 'emit').and.callFake((_) => {});
      subject.filesToUpload = [new File([], 'dummy-filename')];
      subject.estimateId = 'dummy-estimate-id';
      subject.selectedConvertType = 'png';
      subject.requestNewUpload();

      const expectedUploadRequest = {
        files: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimate-id',
        convertTo: 'png',
      };
      expect(uploadRequestEmitSpy).toHaveBeenCalledTimes(1);
      expect(uploadRequestEmitSpy).toHaveBeenCalledWith(expectedUploadRequest);
    });

    const testCases = [
      {
        scenario: 'filesToUpload is null',
        filesToUpload: null,
        estimateId: 'dummy-estimate-id',
        selectedConvertType: 'png',
      },
      {
        scenario: 'filesToUpload length is 0',
        filesToUpload: [],
        estimateId: 'dummy-estimate-id',
        selectedConvertType: 'png',
      },
      {
        scenario: 'estimateId is null',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: null,
        selectedConvertType: 'png',
      },
      {
        scenario: 'estimateId is undefined',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: undefined,
        selectedConvertType: 'png',
      },
      {
        scenario: 'estimateId is empty',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: '',
        selectedConvertType: 'png',
      },
      {
        scenario: 'selectedConvertType is null',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimate-id',
        selectedConvertType: null,
      },
      {
        scenario: 'selectedConvertType is undefined',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimate-id',
        selectedConvertType: undefined,
      },
      {
        scenario: 'selectedConvertType is empty',
        filesToUpload: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimate-id',
        selectedConvertType: '',
      },
    ];

    testCases.forEach((testCase) => {
      it(`should not emit the uploadRequest event when the ${testCase.scenario}`, () => {
        const uploadRequestEmitSpy = spyOn(subject.requestUpload, 'emit').and.callFake((_) => {});
        subject.filesToUpload = testCase.filesToUpload;
        subject.estimateId = testCase.estimateId;
        subject.selectedConvertType = testCase.selectedConvertType;
        subject.requestNewUpload();

        expect(uploadRequestEmitSpy).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('queryUploadedDrawing', () => {
    it('should emit the queryUpload event', () => {
      const queryUploadEmitSpy = spyOn(subject.queryUpload, 'emit').and.callFake((_) => {});

      subject.estimateId = 'dummy-estimate-id';
      const conversionId = 'dummy-conversion-id';

      const queryUploadRequest = {
        conversionId: conversionId,
        estimateId: 'dummy-estimate-id',
      };
      subject.queryUploadedDrawing(conversionId);

      expect(queryUploadEmitSpy).toHaveBeenCalledTimes(1);
      expect(queryUploadEmitSpy).toHaveBeenCalledWith(queryUploadRequest);
    });

    const testCases = [
      { scenario: 'conversionId is null', conversionId: null },
      { scenario: 'conversionId is undefined', conversionId: undefined },
      { scenario: 'conversionId is empty', conversionId: '' },
    ];

    testCases.forEach((testCase) => {
      it(`should not emit the queryUpload event when the ${testCase.scenario}`, () => {
        const queryUploadEmitSpy = spyOn(subject.queryUpload, 'emit').and.callFake((_) => {});
        subject.queryUploadedDrawing(testCase.conversionId);

        expect(queryUploadEmitSpy).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('handleFileInput', () => {
    it('should set the filesToUpload property', () => {
      const files = [new File([], 'dummy-file-name')];
      subject.handleFileInput(files);

      expect(subject.filesToUpload).toEqual(files);
    });
  });

  describe('sortBy', () => {
    it('should sort pages by property', () => {
      const page1: Page = {
        conversionId: 'conversionId1',
        converted: true,
        drawingId: 'drawingId1',
        estimateId: 'estimateId',
        expectedPages: 24,
        id: 'id1',
        uploaded: new Date(),
        modified: new Date(),
        pageNumber: 1,
        storageName: 'storage',
        userId: 'userId',
        fileName: 'filename',
      };

      const page2: Page = {
        conversionId: 'conversionId2',
        converted: true,
        drawingId: 'drawingId2',
        estimateId: 'estimateId',
        expectedPages: 24,
        id: 'id2',
        uploaded: new Date(),
        modified: new Date(),
        pageNumber: 2,
        storageName: 'storage',
        userId: 'userId',
        fileName: 'filename',
      };

      const pages = [page2, page1];
      const sortedPages = subject.sortBy('pageNumber', pages);

      expect(sortedPages).toEqual([page1, page2]);
    });
  });

  describe('pending conversions', () => {
    const metadata = {
      conversionId: 'dummy-conversion-id',
      convertTo: 'png',
      drawingId: 'dummy-drawing-id',
      estimateId: 'dummy-estimate-id',
      fileName: 'dummy-filename',
      pageNumber: 1,
      storageName: 'dummy-storagename',
      userId: 'dummy-user-id',
      customerId: 'dummy-customer-id',
      expectedPages: 2,
    };

    const conversion = {
      conversionId: 'dummy-conversion-id',
      metadata: metadata,
      sharedUploadUrl: 'dummy-shared-upload-url',
      uploaded: true,
      converted: false,
    };

    const testCases = [
      { scenario: 'pendingConversions is null', pendingConversions: null },
      { scenario: 'pendingConversions length is zero', pendingConversions: [] },
    ];

    testCases.forEach((testCase) => {
      it(`should exit if ${testCase.scenario}`, () => {
        const selectedConversionIdNextSPy = spyOn(subject.selectedConversionId, 'next').and.callFake((_) => {});
        subject.pendingConversions = testCase.pendingConversions;

        expect(selectedConversionIdNextSPy).toHaveBeenCalledTimes(0);
      });
    });

    it(`should call hubConnection initialize method if it's not already initialized`, () => {
      const pendingConversions = [conversion];

      subject.isHubConnectionInitialized = false;
      subject.conversionResults = null;

      const azureServiceSpy = spyOn(azureSignalRService, 'initializeHubConnection').and.callFake(
        () => new Promise((resolve, _) => {})
      );
      subject.pendingConversions = pendingConversions;

      expect(azureServiceSpy).toHaveBeenCalled();
    });

    it(`should iterate through all pending conversion results`, () => {
      const selectedConversionIdNextSpy = spyOn(subject.selectedConversionId, 'next').and.callFake((_) => {});
      const expectedConversionResults = [
        {
          conversionId: metadata.conversionId,
          converted: false,
          drawingId: metadata.drawingId,
          estimateId: metadata.estimateId,
          expectedPageCount: -1,
          fileName: metadata.fileName,
          id: metadata.conversionId,
          modified: undefined,
          pageCount: 0,
          pages: [],
          started: undefined,
          storageName: metadata.storageName,
          totalConversionSeconds: -1,
          userId: metadata.userId,
        },
      ];

      const pendingConversions = [conversion];

      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.conversionResults = null;
      subject.pendingConversions = pendingConversions;

      expect(selectedConversionIdNextSpy).toHaveBeenCalledTimes(1);
      expect(selectedConversionIdNextSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);

      expect(subject.conversionResults).toEqual(expectedConversionResults);

      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(messageReceivedSubjectSubscribeSpy).toHaveBeenCalledTimes(1);
    });

    it(`should iterate through all pending conversion results and check if result already exists`, () => {
      const selectedConversionIdNextSpy = spyOn(subject.selectedConversionId, 'next').and.callFake((_) => {});
      const expectedConversionResults = [
        {
          conversionId: metadata.conversionId,
          converted: false,
          drawingId: metadata.drawingId,
          estimateId: metadata.estimateId,
          expectedPageCount: -1,
          fileName: metadata.fileName,
          id: metadata.conversionId,
          modified: undefined,
          pageCount: 0,
          pages: [],
          started: undefined,
          storageName: metadata.storageName,
          totalConversionSeconds: -1,
          userId: metadata.userId,
        },
      ];

      const pendingConversions = [conversion];

      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.conversionResults = null;
      subject.pendingConversions = pendingConversions;
      subject.pendingConversions = pendingConversions;

      expect(selectedConversionIdNextSpy).toHaveBeenCalledTimes(2);
      expect(selectedConversionIdNextSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);

      expect(subject.conversionResults).toEqual(expectedConversionResults);

      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledTimes(2);
      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledTimes(2);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(messageReceivedSubjectSubscribeSpy).toHaveBeenCalledTimes(2);
    });

    it(`should connect to signalR hub and subscribe to data`, () => {
      const pendingConversions = [conversion];

      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(messageReceivedSubjectSubscribeSpy).toHaveBeenCalledTimes(1);
    });

    it(`should wait for signalR hub connection, connect to it and subscribe to data `, fakeAsync(() => {
      const pendingConversions = [conversion];

      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = false;

      const azureSignalRServiceInitializeSpy = spyOn(azureSignalRService, 'initializeHubConnection').and.callFake(
        () =>
          new Promise<HubConnection>((resolve, _) => {
            resolve(null);
          })
      );
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceConnectSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceMessageReceivedSpy).toHaveBeenCalledWith(pendingConversions[0].conversionId);
      expect(messageReceivedSubjectSubscribeSpy).toHaveBeenCalledTimes(1);
    }));

    it(`should handle new signalR message received`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      const message = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: metadata.expectedPages.toString(),
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const page: Page = {
        conversionId: message.ConversionId,
        converted: message.Converted,
        drawingId: message.DrawingId,
        estimateId: message.EstimateId,
        expectedPages: 2,
        id: message.ConversionId,
        uploaded: message.Uploaded,
        modified: message.Modified,
        pageNumber: 1,
        storageName: message.StorageName,
        userId: message.UserId,
        fileName: message.FileName,
      };

      messageReceivedSubject.next(message);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages).toEqual([page]);
      expect(subject.conversionResults[0].pageCount).toEqual(1);
      expect(subject.conversionResults[0].started).toEqual(new Date(page.uploaded));
    }));

    it(`should handle new signalR message received - exit if conversion id not present in list`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      const message = {
        ConversionId: 'dummy-another-conversion-id',
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: metadata.expectedPages.toString(),
        Id: 'dummy-another-conversion-id',
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      messageReceivedSubject.next(message);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages).toEqual([]);
    }));

    it(`should handle new signalR message received - exit if page received is already present in list`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      const message = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: metadata.expectedPages.toString(),
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const page: Page = {
        conversionId: message.ConversionId,
        converted: message.Converted,
        drawingId: message.DrawingId,
        estimateId: message.EstimateId,
        expectedPages: 2,
        id: message.ConversionId,
        uploaded: message.Uploaded,
        modified: message.Modified,
        pageNumber: 1,
        storageName: message.StorageName,
        userId: message.UserId,
        fileName: message.FileName,
      };

      subject.pendingConversions = [conversion];
      subject.conversionResults.find((x) => x.conversionId === metadata.conversionId).pages.push(page);

      messageReceivedSubject.next(message);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages.length).toEqual(1);
      expect(subject.conversionResults[0].pages).toEqual([page]);
    }));

    it(`should handle new signalR message received - exit if message received doesn't define the expected pages count correctly - conversion failed`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      const message = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: -1,
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      messageReceivedSubject.next(message);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages.length).toEqual(0);
      expect(subject.conversionResults[0].pages).toEqual([]);
      expect(subject.conversionResults[0].converted).toEqual(false);
    }));

    it(`should finalize conversion when all pages are received`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );
      const azureSignalRServiceDisconnectSpy = spyOn(azureSignalRService, 'disconnectFrom').and.callFake(
        () => new Promise((resolve, _) => {})
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      const message = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: 2,
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const message2 = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: 2,
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '2',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const page1: Page = {
        conversionId: message.ConversionId,
        converted: message.Converted,
        drawingId: message.DrawingId,
        estimateId: message.EstimateId,
        expectedPages: 2,
        id: message.ConversionId,
        uploaded: message.Uploaded,
        modified: message.Modified,
        pageNumber: 1,
        storageName: message.StorageName,
        userId: message.UserId,
        fileName: message.FileName,
      };

      const page2: Page = {
        conversionId: message2.ConversionId,
        converted: message2.Converted,
        drawingId: message2.DrawingId,
        estimateId: message2.EstimateId,
        expectedPages: 2,
        id: message2.ConversionId,
        uploaded: message2.Uploaded,
        modified: message2.Modified,
        pageNumber: 2,
        storageName: message2.StorageName,
        userId: message2.UserId,
        fileName: message2.FileName,
      };

      messageReceivedSubject.next(message);
      messageReceivedSubject.next(message2);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages.length).toEqual(2);
      expect(subject.conversionResults[0].pages).toEqual([page1, page2]);
      expect(subject.conversionResults[0].converted).toEqual(true);

      expect(azureSignalRServiceDisconnectSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceDisconnectSpy).toHaveBeenCalledWith(conversion.conversionId);
    }));

    it(`should finalize conversion when all pages are received - mark conversion failed if not all pages are converted`, fakeAsync(() => {
      const azureSignalRService = TestBed.inject(AzureSignalRService);
      subject.isHubConnectionInitialized = true;
      const azureSignalRServiceConnectSpy = spyOn(azureSignalRService, 'connectTo').and.callFake(
        (_) => conversion.conversionId
      );
      const azureSignalRServiceDisconnectSpy = spyOn(azureSignalRService, 'disconnectFrom').and.callFake(
        () => new Promise((resolve, _) => {})
      );

      const messageReceivedSubject = new Subject<any>();

      const messageReceivedSubjectSubscribeSpy = spyOn(messageReceivedSubject, 'subscribe').and.callThrough();
      const azureSignalRServiceMessageReceivedSpy = spyOn(azureSignalRService.messagesReceived, 'get').and.callFake(
        (_) => messageReceivedSubject
      );

      subject.pendingConversions = [conversion];

      const message = {
        ConversionId: metadata.conversionId,
        Converted: true,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: 2,
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: new Date(),
        PageNumber: '1',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const modifiedDate = new Date();
      modifiedDate.setSeconds(-20);
      const message2 = {
        ConversionId: metadata.conversionId,
        Converted: false,
        DrawingId: metadata.drawingId,
        EstimateId: metadata.estimateId,
        ExpectedPages: 2,
        Id: metadata.conversionId,
        Uploaded: new Date(),
        Modified: modifiedDate,
        PageNumber: '2',
        StorageName: metadata.storageName,
        UserId: metadata.userId,
        FileName: metadata.fileName,
      };

      const page1: Page = {
        conversionId: message.ConversionId,
        converted: message.Converted,
        drawingId: message.DrawingId,
        estimateId: message.EstimateId,
        expectedPages: 2,
        id: message.ConversionId,
        uploaded: message.Uploaded,
        modified: message.Modified,
        pageNumber: 1,
        storageName: message.StorageName,
        userId: message.UserId,
        fileName: message.FileName,
      };

      const page2: Page = {
        conversionId: message2.ConversionId,
        converted: message2.Converted,
        drawingId: message2.DrawingId,
        estimateId: message.EstimateId,
        expectedPages: 2,
        id: message2.ConversionId,
        uploaded: message2.Uploaded,
        modified: message2.Modified,
        pageNumber: 2,
        storageName: message2.StorageName,
        userId: message2.UserId,
        fileName: message2.FileName,
      };

      messageReceivedSubject.next(message2);

      tick(3000); // 3 sec
      fixture.detectChanges();

      messageReceivedSubject.next(message);

      tick(3000); // 3 sec
      fixture.detectChanges();

      expect(subject.conversionResults[0].pages.length).toEqual(2);
      expect(subject.conversionResults[0].pages).toEqual([page1, page2]);
      expect(subject.conversionResults[0].converted).toEqual(false);

      expect(azureSignalRServiceDisconnectSpy).toHaveBeenCalledTimes(1);
      expect(azureSignalRServiceDisconnectSpy).toHaveBeenCalledWith(conversion.conversionId);
    }));

    it(`should disconnect all pending conversions signalR connections on destroy`, () => {
      const conversion2 = {
        conversionId: 'dummy-conversion-id-2',
        metadata: metadata,
        sharedUploadUrl: 'dummy-shared-upload-url-2',
        uploaded: true,
        converted: false,
      };

      const pendingConversions = [conversion, conversion2];

      subject.isHubConnectionInitialized = false;
      subject.conversionResults = null;

      const azureServiceSpy = spyOn(azureSignalRService, 'disconnectFrom').and.callFake(
        () => new Promise((resolve, _) => {})
      );
      subject.pendingConversions = pendingConversions;

      subject.ngOnDestroy();

      expect(azureServiceSpy).toHaveBeenCalledTimes(2);
      expect(azureServiceSpy).toHaveBeenCalledWith(conversion.conversionId);
      expect(azureServiceSpy).toHaveBeenCalledWith(conversion2.conversionId);
    });
  });
});
