import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddNewHeaderComponent } from './add-new-header.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxButtonModule } from 'devextreme-angular';

describe('AddNewHeaderComponent', () => {
  let component: AddNewHeaderComponent;
  let fixture: ComponentFixture<AddNewHeaderComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewHeaderDialog: () => {},
      isAddNewHeaderDialogVisible$: of({
        flag: true,
        newHeaderData: {
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "Data",
          mappedTo: "UPC Number",
          businessRule: null,
          notes: null,
          mapStatus: null,
          approvalStatus: ""
        },
        jobConfigData: [{
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: "Approved"
        }]
      })
    });

    TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        DxButtonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [AddNewHeaderComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddNewHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('close add new header dialog', () => {
    spyOn(component, 'onAddNewHeaderDialogClose').and.callThrough();
    component.onAddNewHeaderDialogClose();
    expect(component.onAddNewHeaderDialogClose).toHaveBeenCalled();
  });

  describe('add new header', () => {
    const cases = [
      [
        {
          id: 1,
          name: {
            id: 123,
            importedFileHeader: 'UPC',
            sampleValue: '123',
            mappedTo: 'UPC Number',
            businessRule: null,
            notes: null,
            mapStatus: 'User Created',
            approvalStatus: false,
          },
          separator: 'Comma(,)',
        },
        {
          id: 1,
          name: {
            id: 123,
            importedFileHeader: 'UPC',
            sampleValue: '123',
            mappedTo: 'UPC Number',
            businessRule: null,
            notes: null,
            mapStatus: 'User Created',
            approvalStatus: false,
          },
          separator: 'Comma(,)',
        },
      ],
      [
        {
          id: 1,
          name: {
            id: 123,
            importedFileHeader: 'UPC',
            sampleValue: '123',
            mappedTo: 'UPC Number',
            businessRule: null,
            notes: null,
            mapStatus: 'User Created',
            approvalStatus: false,
          },
          separator: 'Comma(,)',
        },
      ]
    ];
    cases.forEach(data=>{
      it('should add new header', () => {
        component.columns = data;
        spyOn(component, 'addNewHeader').and.callThrough();
        component.addNewHeader();
        expect(component.addNewHeader).toHaveBeenCalled();
      })
    })
  });

  it('should add New Column', () => {
    spyOn(component, 'onNewColumn').and.callThrough();
    component.onNewColumn();
    expect(component.onNewColumn).toHaveBeenCalled();
  });

  it('should clear Column', () => {
    let data = 1;
    spyOn(component, 'onClearColumn').and.callThrough();
    component.onClearColumn(data);
    expect(component.onClearColumn).toHaveBeenCalled();
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        selectedMappedTo: "abc",
        columns: [
          {
            name: "data",
            separator: "Comma"
          },
          {
            name: "data",
            separator: "Comma"
          }
        ],
        expected: false
      },
      {
        selectedMappedTo: "abc",
        columns: [
          {
            name: "",
            separator: ""
          },
          {
            name: "",
            separator: ""
          }
        ],
        expected: true
      }
    ]

    cases.forEach(data => {
      it('should disable/enable submit button', () => {
        component.selectedMappedTo = data.selectedMappedTo;
        component.columns = data.columns;
        spyOn(component, 'disabledAddButton').and.callThrough();
        const result = component.disabledAddButton();
        expect(result).toEqual(data.expected);
      });
    });
  });

});
