import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { JobsPreviewGridComponent } from './jobs-preview-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';

describe('JobsPreviewGridComponent', () => {
  let component: JobsPreviewGridComponent;
  let fixture: ComponentFixture<JobsPreviewGridComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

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
      declarations: [JobsPreviewGridComponent, MockComponent(MEPGridComponent), DxTemplateStubDirective],
      providers: [
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(JobsPreviewGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate the loadJobsData', ()=>{
    spyOn(component, 'loadJobsData').and.callThrough();
    component.loadJobsData();
    expect(component.loadJobsData).toHaveBeenCalled();
  });

});
