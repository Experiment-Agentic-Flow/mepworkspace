import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ImportButtonComponent } from './import-button.component';
import { ImportCrossReferenceComponent } from '../import-cross-reference/import-cross-reference.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ImportButtonComponent', () => {
  let component: ImportButtonComponent;
  let fixture: ComponentFixture<ImportButtonComponent>;

  beforeEach(waitForAsync(() => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openImportCrossReferenceFilePopUp: () => {},
      isImportCrossReferencePopUpVisible$: of(true),
    });

    TestBed.configureTestingModule({
      declarations: [ImportButtonComponent, MockComponent(ImportCrossReferenceComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onImportClickSpy', () => {
    it(`should call import method`, () => {
      const fixture = TestBed.createComponent(ImportButtonComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onImportClickSpy = spyOn(component, 'onImportClick').and.callThrough();
      component.onImportClick();
      expect(onImportClickSpy).toHaveBeenCalled();
    });
  });
});
