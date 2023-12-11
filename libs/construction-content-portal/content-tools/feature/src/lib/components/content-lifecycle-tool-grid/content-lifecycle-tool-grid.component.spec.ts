import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentLifecycleToolGridComponent } from './content-lifecycle-tool-grid.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';

describe('ContentLifecycleToolGridComponent', () => {
  let component: ContentLifecycleToolGridComponent;
  let fixture: ComponentFixture<ContentLifecycleToolGridComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [ContentLifecycleToolGridComponent, DxTemplateStubDirective ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleToolGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('toggle status behaviour', () => {
    const cases = [
      {
        event: { value: true },
        cellData: {
          data: {
            id: 1,
            parentId: 1,
            name: 'Manufacturer 1',
            softDelete: true,
            discontinued: false,
            disabled: true,
            isSoftDeleteChanged: false,
            isDiscontinuedChanged: false,
            isDisabledChanged: false,
            changeStatus: false,
            isType: 'manufacturer',
          },
        },
      },
      {
        event: { value: true },
        cellData: {
          data: {
            id: 2,
            parentId: 1,
            name: 'Manufacturer 2',
            softDelete: true,
            discontinued: false,
            disabled: true,
            isSoftDeleteChanged: false,
            isDiscontinuedChanged: false,
            isDisabledChanged: false,
            changeStatus: false,
            isType: 'product',
          },
        },
      },
      {
        event: { value: true },
        cellData: {
          data: {
            id: 14,
            parentId: 13,
            mfrId: 12,
            name: 'Component 1',
            softDelete: true,
            discontinued: false,
            disabled: true,
            isSoftDeleteChanged: false,
            isDiscontinuedChanged: false,
            isDisabledChanged: false,
            changeStatus: false,
            isType: 'component',
          },
        },
      },
    ];
    cases.forEach((c) => {

      it('should refresh grid on soft delete toggle', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleSoftDelete').and.callThrough();
        component.onToggleSoftDelete(c.event, c.cellData);
        expect(component.treeList.instance.refresh).toHaveBeenCalled();
      });

      it('should refresh grid on discontinued toggle', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleDiscontinued').and.callThrough();
        component.onToggleDiscontinued(c.event, c.cellData);
        expect(component.treeList.instance.refresh).toHaveBeenCalled();
      });

      it('should refresh grid on disabled toggle', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleDisabled').and.callThrough();
        component.onToggleDisabled(c.event, c.cellData);
        expect(component.treeList.instance.refresh).toHaveBeenCalled();
      });
    });
  });

  describe('canDeactivate Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canDeactivate();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canDeactivate).toBeTruthy();
      });
    });
  });
});
