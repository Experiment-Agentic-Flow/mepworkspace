import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddCompanyStylesComponent } from './add-company-styles.component';

describe('AddCompanyStylesComponent', () => {
  let component: AddCompanyStylesComponent;
  let fixture: ComponentFixture<AddCompanyStylesComponent>;

  const COMPANY_STYLES_MOCK: Style[] = <any>[
    {
      id: 'id',
      jobId: null,
      name: 'test',
      pointStyle: CircleStyle.circle,
      linePattern: LinePatternType.Solid,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      opacity: 1,
    },
    {
      id: 'default',
      jobId: null,
      name: 'default',
      pointStyle: CircleStyle.circle,
      linePattern: LinePatternType.Solid,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      opacity: 1,
    },
  ];

  const JOB_STYLES_MOCK: Style[] = <any>[
    {
      id: 'id',
      jobId: 'job-id',
      name: 'test job style',
      pointStyle: CircleStyle.circle,
      linePattern: LinePatternType.Solid,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      opacity: 1,
      sourceId: 'some id',
    },
  ];

  const JOB_STYLES_COMPLETE_MOCK: Style[] = <any>[
    {
      id: 'id',
      jobId: 'job-id',
      name: 'test job style',
      pointStyle: CircleStyle.circle,
      linePattern: LinePatternType.Solid,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      opacity: 1,
      sourceId: 'id',
    },
  ];

  const stylesFacadeStub = {
    addCompanyStylesToJob: () => {},
    toggleAddCompanyStylesDialog() {},
    companyStyles$: of(COMPANY_STYLES_MOCK),
    jobStyles$: of(JOB_STYLES_MOCK),
  };

  const stateServiceStub = MockService(StateService, {
    selectedEstimate$: of({ id: 'job-id' } as Estimate),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [AddCompanyStylesComponent],
      providers: [
        { provide: TranslocoService },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent() {
    fixture = TestBed.createComponent(AddCompanyStylesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('setupStylesDataSource', () => {
    it('should call ngOnInit and display company styles not already added', () => {
      stylesFacadeStub.jobStyles$ = of(JOB_STYLES_MOCK);
      createComponent();

      var styles = [];
      component.styles
        .store()
        .load()
        .then((data) => styles.push(...[data]));

      expect(styles[0]).toEqual(COMPANY_STYLES_MOCK.filter((style) => style.id != 'default'));
    });

    it('should call ngOnInit and display no company styles to be added', () => {
      stylesFacadeStub.jobStyles$ = of(JOB_STYLES_COMPLETE_MOCK);
      createComponent();

      var styles = [];
      component.styles
        .store()
        .load()
        .then((data) => styles.push(...[data]));

      expect(styles[0]).toEqual([]);
    });
  });

  describe('onClose', () => {
    it('should call toggleAddCompanyStylesDialog() on style facade when user clicks on cancel', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = jest.spyOn(stylesFacade, 'toggleAddCompanyStylesDialog');

      createComponent();
      component.onClose();

      expect(expectedSpy).toHaveBeenCalled();
    });
  });

  describe('onAddCompanyStyles', () => {
    it('should add company styles to job', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      jest.spyOn(stylesFacade, 'addCompanyStylesToJob');

      createComponent();
      component.selectedIds = ['id'];

      component.onAddCompanyStyles();

      expect(stylesFacade.addCompanyStylesToJob).toHaveBeenCalledWith(['id'], 'job-id');
    });
  });

  describe('onContentReady', () => {
    it('should get correct translation for Select All text', () => {
      const translocoService = TestBed.inject(TranslocoService);

      translocoService.translate = jest.fn().mockReturnValue('translate').mockReturnValue('translated text');

      const event = <any>{ component: { option() {} } };
      const contentSpy = jest.spyOn(event.component, 'option');

      createComponent();
      fixture.componentInstance.onContentReady(event);

      expect(contentSpy).toHaveBeenCalledWith('selectAllText', 'translated text');
    });
  });

  it('should disable add styles primary button when nothing is selected', () => {
    createComponent();
    component.selectedIds = [];

    const addStyles = fixture.debugElement.query(By.css('.theme-button-primary')).nativeElement as HTMLButtonElement;

    expect(addStyles.disabled).toBeTruthy();
  });
});
