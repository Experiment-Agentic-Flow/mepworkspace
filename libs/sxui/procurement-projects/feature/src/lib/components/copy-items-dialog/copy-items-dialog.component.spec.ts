import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomLineResponse, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { AddNewBomComponent } from '../add-new-bom/add-new-bom.component';
import { AllBomsGridComponent } from '../all-boms-grid/all-boms-grid.component';
import { CopyItemsDialogComponent } from './copy-items-dialog.component';

describe('CopyItemsDialogComponent', () => {
  let component: CopyItemsDialogComponent;
  let fixture: ComponentFixture<CopyItemsDialogComponent>;
  let router: Router;
  let selectedBoms: BomModel[];
  let selectedBomLines: BomLineResponse[];

  beforeEach(async () => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedBoms$: EMPTY,
      selectedBomLines$: EMPTY,
      isAddNewBomLinesFailure$: EMPTY,
      isAddNewBomLinesSuccess$: EMPTY,
      addNewBomLines: () => {},
      selectedBoms: () => {},
      selectedBomLines: () => {},
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    selectedBoms = [
      {
        id: 'id-1',
        projectId: 'project-1',
        name: 'name1',
        description: 'description',
        applicationName: 'application-name',
        createDate: new Date(),
        createdBy: 'createdBy',
        lastUpdatedDate: new Date(),
      },
      {
        id: 'id-2',
        projectId: 'project-2',
        name: 'name2',
        description: 'description',
        applicationName: 'application-name',
        createDate: new Date(),
        createdBy: 'createdBy',
        lastUpdatedDate: new Date(),
      },
    ];

    selectedBomLines = [
      {
        id: 'id-1',
        catalog: 'catalog',
        bomId: 'bomId',
        quantity: 1,
        isAlternate: false,
      } as BomLineResponse,
    ];

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule.withRoutes([]),
        DxPopupModule,
      ],
      declarations: [
        CopyItemsDialogComponent,
        MockDirective(SpinnerDirective),
        MockComponent(AllBomsGridComponent),
        MockComponent(AddNewBomComponent),
      ],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CopyItemsDialogComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translateObject = jasmine
      .createSpy('translateObject')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('CountOfSelectedBoms', () => {
    it('should set the countOfSelectedBoms on ngOnInit()', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      projectsFacade.selectedBoms$ = of(selectedBoms);
      fixture.detectChanges();

      expect(component.countOfselectedBoms).toEqual(selectedBoms.length);
    });
  });

  describe('SetupTabs', () => {
    it('should setup tabs when the dialog is pop-up', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.ngOnChanges();

      expect(component.tabs).not.toBe([]);
      expect(component.tabs.length).toEqual(2);
    });

    it('should set the right configuration for first tab', () => {
      mockTranslateObject('procurementProjects.copyItemsDialog.allBomsTabs', 'AllBoms');

      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.ngOnChanges();

      expect(component.tabs[0]).toEqual({ id: 'allBomsTab', label: 'AllBoms', active: true });
    });

    it('should set the right configuration for second tab', () => {
      mockTranslateObject('procurementProjects.copyItemsDialog.createNewTab', 'NewBom');

      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.ngOnChanges();

      expect(component.tabs[1]).toEqual({ id: 'createNewTab', label: 'NewBom', active: false });
    });
  });

  describe('OnCopyClick', () => {
    let projectsFacade: SxuiProjectsFacade;
    let toastService: MepToastService;
    let isAddNewBomLinesFailure: Subject<any>;
    let isAddNewBomLinesSuccess: Subject<any>;

    beforeEach(() => {
      isAddNewBomLinesFailure = new Subject();
      isAddNewBomLinesSuccess = new Subject();

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'addNewBomLines');
      spyOn(projectsFacade, 'selectedBoms');
      spyOn(projectsFacade, 'selectedBomLines');

      projectsFacade.isAddNewBomLinesFailure$ = isAddNewBomLinesFailure.asObservable();
      projectsFacade.isAddNewBomLinesSuccess$ = isAddNewBomLinesSuccess.asObservable();
      projectsFacade.selectedBomLines$ = of(selectedBomLines);
      projectsFacade.selectedBoms$ = of(selectedBoms);

      fixture = TestBed.createComponent(CopyItemsDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      spyOn(component.closeEvent, 'emit');
    });

    it('should display an error toast message when the bomLines were not added', () => {
      mockTranslateObject('procurementProjects.copyItemsDialog.errorMessage', 'Failed to add bomLines');

      fixture.detectChanges();
      component.onCopyClick();

      isAddNewBomLinesFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(component.closeEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to add bomLines');
    });

    it('should display an success toast message when the bomLines were copied to multiple boms', () => {
      mockTranslateObject('procurementProjects.copyItemsDialog.successMessageBoms', 'Bom lines were copied');

      fixture.detectChanges();
      component.onCopyClick();

      isAddNewBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(component.allBomsTabActive).toEqual(true);
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(projectsFacade.selectedBoms).toHaveBeenCalled();
      expect(projectsFacade.selectedBomLines).toHaveBeenCalled();
      expect(component.closeEvent.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('Bom lines were copied');
    });

    it('should display an success toast message when the bomLines were copied to only one bom', () => {
      let translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.copyItemsDialog.successMessageBom', { bomName: 'name1' } as any)
        .and.returnValue('The bom lines were copied to bom');
      selectedBoms = selectedBoms.filter((bom) => bom.name !== 'name2');

      projectsFacade.selectedBoms$ = of(selectedBoms);
      fixture.detectChanges();
      component.onCopyClick();

      isAddNewBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(component.allBomsTabActive).toEqual(true);
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(projectsFacade.selectedBoms).toHaveBeenCalled();
      expect(projectsFacade.selectedBomLines).toHaveBeenCalled();
      expect(component.closeEvent.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The bom lines were copied to bom');
    });
  });

  describe('OnCreateEvent', () => {
    it('should close popup and redirect user to the new bom', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      const selectedBomsSpy = spyOn(projectsFacade, 'selectedBoms');
      const selectedBomLinesSpy = spyOn(projectsFacade, 'selectedBomLines');
      const closeEventSpy = spyOn(component.closeEvent, 'emit');
      const routerSpy = spyOn(router, 'navigate');

      fixture.detectChanges();
      component.onCreateEvent('bomId');

      expect(closeEventSpy).toHaveBeenCalledOnceWith(true);
      expect(component.allBomsTabActive).toEqual(true);
      expect(selectedBomsSpy).toHaveBeenCalledWith([]);
      expect(selectedBomLinesSpy).toHaveBeenCalledWith([]);
      expect(routerSpy).toHaveBeenCalledWith(['/bom/bomId']);
    });
  });

  describe('OnTabChange', () => {
    it('should set the first tab to active when user click on it', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.setupTabs();
      component.onTabChange({ detail: 'allBomsTab' });

      expect(component.allBomsTabActive).toEqual(true);
      expect(component.tabs[0].active).toEqual(true);
      expect(component.tabs[1].active).toEqual(false);
    });

    it('should set the second tab to active when user click on it', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.setupTabs();
      component.onTabChange({ detail: 'createNewTab' });

      expect(component.allBomsTabActive).toEqual(false);
      expect(component.tabs[0].active).toEqual(false);
      expect(component.tabs[1].active).toEqual(true);
    });
  });

  describe('OnDestroy', () => {
    it('should closeEvent be emitted when the component was destroied', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;
      const closeEventSpy = spyOn(component.closeEvent, 'emit');

      fixture.detectChanges();
      component.ngOnDestroy();

      expect(closeEventSpy).toHaveBeenCalledOnceWith(false);
    });

    it('should closeEvent be emitted when the popup is closed', () => {
      const fixture = TestBed.createComponent(CopyItemsDialogComponent);
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      const selectedBomsSpy = spyOn(projectsFacade, 'selectedBoms');
      const selectedBomLinesSpy = spyOn(projectsFacade, 'selectedBomLines');
      const closeEventSpy = spyOn(component.closeEvent, 'emit');

      fixture.detectChanges();
      component.closePopUp();

      expect(closeEventSpy).toHaveBeenCalledOnceWith(false);
      expect(component.allBomsTabActive).toEqual(true);
      expect(selectedBomsSpy).toHaveBeenCalledWith([]);
      expect(selectedBomLinesSpy).toHaveBeenCalledWith([]);
    });
  });
});
