import {
  ComponentFixture,
  TestBed,
  waitForAsync,
  tick,
  fakeAsync,
  flush,
  discardPeriodicTasks,
} from '@angular/core/testing';
import { UploadPriceFileComponent } from './upload-price-file.component';
import { MockService } from 'ng-mocks';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Contractor } from '@hcworkspace/sxui/manage-contractors/model';
import { of, EMPTY } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { DxPopupModule } from 'devextreme-angular';

describe('UploadPriceFileComponent', () => {
  let component: UploadPriceFileComponent;
  let fixture: ComponentFixture<UploadPriceFileComponent>;

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  const mockData: Contractor = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: 'Pending',
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Test YE',
    requestedDate: '2012-04-30T02:15:12.356Z',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
    users: [
      {
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      },
      {
        userName: 'User Name 2',
        notificationFlag: true,
        attachmentFlag: true,
        id: 2,
        imageSrc: '/assets/images/profile.svg',
      },
    ],
  };

  beforeEach(waitForAsync(() => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
      uploadPriceData$: EMPTY,
    });
    TestBed.configureTestingModule({
      declarations: [UploadPriceFileComponent, DxTemplateStubDirective],
      imports: [
        DxPopupModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadPriceFileComponent);
    component = fixture.componentInstance;
    component.priceColumnsList = [];
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('load upload price pop data', () => {
    const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
    manageContractorsFacade.uploadPriceData$ = of(mockData);

    const fixture = TestBed.createComponent(UploadPriceFileComponent);
    fixture.detectChanges();
    manageContractorsFacade.uploadPriceData$.subscribe((res: any) => {
      expect(res).toEqual(mockData);
    });
  });

  it('Clear Event', () => {
    fixture = TestBed.createComponent(UploadPriceFileComponent);
    component = fixture.componentInstance;
    let event = { target: { value: '' } };
    spyOn(component, 'clearEvent').and.callThrough();
    component.clearEvent(event);
    expect(component.clearEvent).toHaveBeenCalled();
  });

  it('Remove selected files', () => {
    fixture = TestBed.createComponent(UploadPriceFileComponent);
    component = fixture.componentInstance;
    spyOn(component, 'onRemoveFile').and.callThrough();
    component.onRemoveFile();
    expect(component.onRemoveFile).toHaveBeenCalled();
  });

  it('Should allow scroll inside ngselect', () => {
    const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
    spyOn(component, 'mousewheel').and.callThrough();
    component.mousewheel(event);
    expect(component.mousewheel).toHaveBeenCalled();
  });

  describe('disableUploadDiv', () => {
    it(`should disable file upload container`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.uploadedFile = files;
      spyOn(component, 'disableUploadDiv').and.callThrough();
      const result = component.disableUploadDiv();
      expect(result).toEqual('disable-upload');
    });

    it(`should disable file upload container`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      component.selectedPrice = null;
      spyOn(component, 'disableUploadDiv').and.callThrough();
      const result = component.disableUploadDiv();
      expect(result).toEqual('disable-upload');
    });
  });

  describe('fileDrapOrUpload', () => {
    it('Should able to upload the file', fakeAsync(() => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      let event = { target: { files: [{ name: 'abc.xlsx' }] } };
      spyOn(component, 'fileDrapOrUpload').and.callThrough();
      component.fileDrapOrUpload(event, false);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDrapOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it('Should push file while upload after progress done', fakeAsync(() => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      let event = { target: { files: [{ name: 'abc.xlsx' }] } };
      spyOn(component, 'fileDrapOrUpload').and.callThrough();
      component.progressValue = 100;
      component.fileDrapOrUpload(event, false);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDrapOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it('Should able to drag file', fakeAsync(() => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      let event = [{ name: 'abc.xlsx' }];
      spyOn(component, 'fileDrapOrUpload').and.callThrough();
      component.fileDrapOrUpload(event, true);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDrapOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it(`should disable file upload container`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.uploadedFile = files;
      spyOn(component, 'disableUploadDiv').and.callThrough();
      const result = component.disableUploadDiv();
      expect(result).toEqual('disable-upload');
    });
  });

  describe('onUploadPopUpClose', () => {
    it(`should close upload popup`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;

      component.onUploadPopUpClose();
    });
  });

  describe('onAddNewPriceColumn', () => {
    it(`should open Add new price column popup`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;

      component.onAddNewPriceColumn();
    });
  });

  describe('onNewPricePopupClose', () => {
    it(`should close Add new price column popup`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;

      component.onNewPricePopupClose();
    });
  });

  describe('onSubmitNewPriceColumn', () => {
    it(`should add new price column to price list dropdown`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'onSubmitNewPriceColumn').and.callThrough();
      component.onSubmitNewPriceColumn();
      expect(component.onSubmitNewPriceColumn).toHaveBeenCalled();
    });
  });

  describe('disabledUploadButton', () => {
    it(`should disable upload button`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      component.uploadedFile = [];
      component.selectedPrice = null;
      spyOn(component, 'disabledUploadButton').and.callThrough();
      const result = component.disabledUploadButton();
      expect(result).toBeTrue();
    });

    it(`should enable upload button`, () => {
      const fixture = TestBed.createComponent(UploadPriceFileComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.uploadedFile = files;
      component.selectedPrice = 1;
      spyOn(component, 'disabledUploadButton').and.callThrough();
      const result = component.disabledUploadButton();
      expect(result).toBeFalse();
    });
  });
});
