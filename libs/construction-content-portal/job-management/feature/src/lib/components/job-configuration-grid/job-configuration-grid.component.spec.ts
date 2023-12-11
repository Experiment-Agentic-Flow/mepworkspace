import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { JobConfigurationGridComponent } from './job-configuration-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('JobConfigurationGridComponent', () => {
  let component: JobConfigurationGridComponent;
  let fixture: ComponentFixture<JobConfigurationGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [JobConfigurationGridComponent, MockComponent(MEPGridComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationGridComponent);
    component = fixture.componentInstance;
    component.jobConfigData = [
      {
        id: 1,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: 'User Input',
        approvalStatus: 'Approved',
      },
      {
        id: 2,
        importedFileHeader: 'GTIN',
        sampleValue: '00724619834',
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: 'Suggested Map',
        approvalStatus: 'Not Approved',
      },
    ];
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return flag based on mappedTo value', ()=>{
    const spy = spyOn(component.emitMappedToValue, 'emit');
    spyOn(component, 'receiveMappedToValue').and.callThrough();
    component.receiveMappedToValue();
    expect(component.receiveMappedToValue).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  it('should return flag based on approval status value', ()=>{
    const spy = spyOn(component.emitApprovalStatusValue, 'emit');
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue();
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });
});
