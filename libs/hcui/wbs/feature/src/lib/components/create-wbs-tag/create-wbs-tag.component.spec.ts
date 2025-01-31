import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CreateWbsTagComponent } from './create-wbs-tag.component';

describe('CreateWbsTagComponent', () => {
  let component: CreateWbsTagComponent;
  let fixture: ComponentFixture<CreateWbsTagComponent>;
  let wbsFacade: WbsFacade;

  beforeEach(async () => {
    wbsFacade = {
      isCreateWbsTagPopupVisible: signal(false)
    } as WbsFacade;

    await TestBed.configureTestingModule({
      imports: [
        CreateWbsTagComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: WbsFacade, useValue: wbsFacade }],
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
    it('should set isCreateWbsTagPopupVisible in webApi on false when popup is closed', () => {
      initComponent();
      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set');

      component.closePopUp();

      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(false);
    });
  });
});
