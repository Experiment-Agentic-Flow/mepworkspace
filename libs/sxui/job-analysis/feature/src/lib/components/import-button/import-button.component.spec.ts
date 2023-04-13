import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ImportButtonComponent } from './import-button.component';

describe('ImportButtonComponent', () => {
  let component: ImportButtonComponent;
  let fixture: ComponentFixture<ImportButtonComponent>;

  beforeEach(waitForAsync(() => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openImportCrossReferenceFilePopUp: () => {},
      isImportCrossReferencePopUpVisible$: of(true),
    });

    TestBed.configureTestingModule({
      declarations: [ImportButtonComponent],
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
