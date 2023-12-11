import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchEditComponent } from './search-edit.component';
import { SearchEditTabs } from '@hcworkspace/construction-content-portal/content-tools/model';
import { ContentToolsFacade } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { DxButtonModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SearchEditComponent', () => {
  let component: SearchEditComponent;
  let fixture: ComponentFixture<SearchEditComponent>;
  beforeEach(waitForAsync(() => {
    const contentToolsFacadeStub = MockService(ContentToolsFacade, {
      rowClicked:()=> {},
      isRowClicked$: of({
        flag: false,
        productName: ""
      })
    });
    TestBed.configureTestingModule({
      imports: [
        DxButtonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
       
        TranslocoLocaleModule
      ],
      declarations: [SearchEditComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } },},
        { provide: ContentToolsFacade, useFactory: () => contentToolsFacadeStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
      .compileComponents();

    fixture = TestBed.createComponent(SearchEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should activate the edit mode', () => {
    spyOn(component, 'activeEditMode').and.callThrough();
    component.activeEditMode();
    expect(component.isEditMode).toBeTruthy();
  });

  it('should set the selected tab when a tab is clicked', () => {
    component.activeTab = SearchEditTabs.Dimensions;
    fixture.detectChanges();

    const tabSelected = { detail: "Dimensions" };
    component.onTabChange(tabSelected);
    fixture.detectChanges();
    component.onTabChange(tabSelected);

    expect(component.activeTab).toEqual("Dimensions");
  });

  describe('canDiscardChanges Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Discard / Cancel', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canDiscardChanges();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[1].onClick(null)).toBeTruthy();
        expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-blue-button' });

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canDiscardChanges).toBeTruthy();
      });
    });
  });

  describe('canChangeRequest Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Submit / Cancel', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canChangeRequest();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[1].onClick(null)).toBeTruthy();
        expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-blue-button' });

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canChangeRequest).toBeTruthy();
      });
    });
  });

  it('should assign flag and product name', () => {
    spyOn(component, 'closeSearchEditValues').and.callThrough();
    component.closeSearchEditValues();
    expect(component.closeSearchEditValues).toHaveBeenCalled();
  });

});
