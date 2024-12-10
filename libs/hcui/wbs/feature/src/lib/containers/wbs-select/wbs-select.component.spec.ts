import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { NEVER, of } from 'rxjs';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';

describe('WbsSelectComponent', () => {
  let component: WbsSelectComponent;
  let fixture: ComponentFixture<WbsSelectComponent>;
  let wbsStateService: WbsStateService;

  beforeEach(() => {
    wbsStateService = MockService(WbsStateService);
    wbsStateService.estimateWbsTreeList$ = NEVER;
    TestBed.configureTestingModule({
      declarations: [WbsSelectComponent, MockComponent(WbsTagSelectComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: WbsStateService, useValue: wbsStateService }],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(WbsSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should get the work breakdown tree list of the estimate and sort them alphabetically', () => {
      const workBreakdownTrees = [
        { name: 'system' } as WorkBreakdownTree,
        { name: 'phase' } as WorkBreakdownTree,
        { name: 'area' } as WorkBreakdownTree,
      ];
      const expectedWorkBreakdownTrees = [
        { name: 'area' } as WorkBreakdownTree,
        { name: 'phase' } as WorkBreakdownTree,
        { name: 'system' } as WorkBreakdownTree,
      ];
      const sortSpy = jest.spyOn(Array.prototype, 'sort').mockImplementation((compareFn) => {
        return expectedWorkBreakdownTrees;
      });
      wbsStateService.estimateWbsTreeList$ = of(workBreakdownTrees);

      initComponent();

      expect(component.workBreakdownTrees).toEqual(expectedWorkBreakdownTrees);
      expect(sortSpy).toHaveBeenCalled();
    });

    it('should render work breakdown trees with translations', () => {
      const systemName = 'system';
      const phaseName = 'phase';
      const areaName = 'area';
      const workBreakdownTrees = [
        { name: systemName } as WorkBreakdownTree,
        { name: phaseName } as WorkBreakdownTree,
        { name: areaName } as WorkBreakdownTree,
      ];
      wbsStateService.estimateWbsTreeList$ = of(workBreakdownTrees);
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementationOnce(() => areaName)
        .mockImplementationOnce(() => phaseName)
        .mockImplementationOnce(() => systemName);

      initComponent();

      const labels = fixture.debugElement.queryAll(By.css('.theme-input-label'));
      expect(labels.length).toBe(3);
      expect(labels[0].nativeElement.textContent).toBe(areaName);
      expect(labels[1].nativeElement.textContent).toBe(phaseName);
      expect(labels[2].nativeElement.textContent).toBe(systemName);
    });
  });
});
