import { signal, WritableSignal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CreateWbsTagComponent } from './create-wbs-tag.component';
import { MockService } from 'ng-mocks';

describe('CreateWbsTagComponent', () => {
  let component: CreateWbsTagComponent;
  let fixture: ComponentFixture<CreateWbsTagComponent>;
  let wbsFacade: WbsFacade;

  beforeEach(async () => {
    wbsFacade = MockService(WbsFacade, {
      isCreateWbsTagPopupVisible: signal(true),
      categoryWbsTagName: signal('')
    }) as WbsFacade;

    await TestBed.configureTestingModule({
      imports: [
        CreateWbsTagComponent,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: WbsFacade, useValue: wbsFacade }
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateWbsTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('closePopUp', () => {
    it('should set isCreateWbsTagPopupVisible on false and categoryWbsTagName empty when popup is closed', () => {
      initComponent();
      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set');
      const categoryWbsTagNameSpy = jest.spyOn(wbsFacade.categoryWbsTagName, 'set');
      component.closePopUp();

      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(false);
      expect(categoryWbsTagNameSpy).toHaveBeenCalledWith('');
    });
  });
  describe('onShown', () => {
    it('should focus on tagNameInput when onShown is called', () => {
      jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set').mockImplementation(() => { return true });

      initComponent();
      jest.spyOn(component.tagNameInput.nativeElement, 'focus').mockImplementation(() => { });

      fixture.detectChanges();
      component.onShown();

      expect(component.tagNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('availableBreakdowns', () => {
    it('should initialize availableBreakdowns', () => {
      initComponent();

      fixture.detectChanges();
      component.initializeBreakdowns();
      expect(component.availableBreakdowns).toEqual([
        { id: 'workBreakdown4', name: 'hcuiWbsFeature.newWbsTag.workBreakdown4' },
        { id: 'workBreakdown3', name: 'hcuiWbsFeature.newWbsTag.workBreakdown3' },
        { id: 'workBreakdown2', name: 'hcuiWbsFeature.newWbsTag.workBreakdown2' }
      ]);
    });

    it('should initialize availableBreakdowns with only workBreakdown when categoryWbsTagName is Work Breakdown', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      (wbsFacade.categoryWbsTagName as WritableSignal<string>).set('Work Breakdown');
      initComponent();

      expect(component.availableBreakdowns).toEqual([{ id: 'Work Breakdown', name: 'hcuiWbsFeature.newWbsTag.workBreakdown1' }]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should reset newWbsTagForm and set currentBreakdown to null when component is destroyed', () => {
      initComponent();
      const newWbsTagFormResetSpy = jest.spyOn(component.newWbsTagForm, 'reset');
      component.ngOnDestroy();

      expect(newWbsTagFormResetSpy).toHaveBeenCalled();
      expect(component.currentBreakdown).toBeNull();
    });
  });
});
