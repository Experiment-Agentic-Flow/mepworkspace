import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DxPopupTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { CreateWorkspaceCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { CreateWorkspacePopupComponent } from './create-workspace-popup.component';

describe('CreateWorkspacePopupComponent', () => {
  let component: CreateWorkspacePopupComponent;
  let fixture: ComponentFixture<CreateWorkspacePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
      declarations: [DxPopupTestDoubleComponent, CreateWorkspacePopupComponent],
      providers: [FormBuilder],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateWorkspacePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not be visible initially', () => {
    const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
    expect(dxPopupElement.visible).toBeFalsy();
  });

  describe('display()', () => {
    it('should set popup as visible if given a workspace', () => {
      component.display({
        workspace: { id: 'test' },
      } as CreateWorkspaceCallbackData);

      fixture.detectChanges();
      const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
      expect(dxPopupElement.visible).toBeTruthy();
    });
  });

  describe('save()', () => {
    it('if NOT displayed, should do nothing', () => {
      expect(() => {
        component.save();
      }).not.toThrow();
    });

    describe('if displayed', () => {
      it('should call save callback', () => {
        const saveCallback = jasmine.createSpy('save');
        component.display({
          workspace: {
            label: 'testLabel',
            set: () => {},
          },
          saveCallback,
          cancelCallback: () => {},
        });

        component.save();

        expect(saveCallback).toHaveBeenCalled();
      });

      it('should reset', () => {
        const saveCallback = jasmine.createSpy('save');
        component.display({
          workspace: {
            label: 'testLabel',
            set: () => {},
          },
          saveCallback,
          cancelCallback: () => {},
        });

        component.save();

        fixture.detectChanges();
        const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        expect(dxPopupElement.visible).toBeFalsy();

        saveCallback.calls.reset();
        component.save();
        expect(saveCallback).not.toHaveBeenCalled();
      });

      describe('properties set', () => {
        let workspace, callbackData;
        beforeEach(() => {
          workspace = {
            label: 'testLabel',
            set(args) {
              Object.assign(this, args);
            },
          };
          callbackData = {
            workspace,
            saveCallback: () => {},
            cancelCallback: () => {},
          };
        });

        describe('label', () => {
          it('should not be changed if form is invalid (label is empty)', () => {
            component.display(callbackData);

            component.label.setValue('');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should not be changed if form is invalid (label is whitespace)', () => {
            component.display(callbackData);

            component.label.setValue(' ');
            component.save();

            expect(workspace.label).toBe('testLabel');
          });

          it('should be retained if it was NOT changed', () => {
            component.display(callbackData);
            component.save();
            expect(workspace.label).toBe('testLabel');
          });

          it('should be changed if it was changed', () => {
            component.display(callbackData);

            component.label.setValue('updatedLabel');
            component.save();

            expect(workspace.label).toBe('updatedLabel');
          });
        });
      });
    });
  });

  describe('cancel()', () => {
    it('if NOT displayed, should do nothing', () => {
      expect(() => {
        component.cancel();
      }).not.toThrow();
    });

    describe('if displayed', () => {
      it('should call cancel callback', () => {
        const cancelCallback = jasmine.createSpy('cancel');
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback,
        });

        component.cancel();

        expect(cancelCallback).toHaveBeenCalled();
      });

      it('should reset', () => {
        const cancelCallback = jasmine.createSpy('cancel');
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback,
        });

        component.cancel();

        fixture.detectChanges();
        const dxPopupElement = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        expect(dxPopupElement.visible).toBeFalsy();

        cancelCallback.calls.reset();
        component.cancel();
        expect(cancelCallback).not.toHaveBeenCalled();
      });

      it('should cancel and reset when dx-popup is hidden', () => {
        const cancelCallback = jasmine.createSpy('cancel');
        component.display({
          workspace: {},
          saveCallback: () => {},
          cancelCallback,
        });
        fixture.detectChanges();

        // workspace is bound to dx-popup's visibility, and dx-popup sets it to false when Escape is pressed
        component.workspace = false;
        const dxPopupComponent = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent)).componentInstance;
        dxPopupComponent.onHiding.emit();

        fixture.detectChanges();
        expect(cancelCallback).toHaveBeenCalled();
      });
    });
  });
});
