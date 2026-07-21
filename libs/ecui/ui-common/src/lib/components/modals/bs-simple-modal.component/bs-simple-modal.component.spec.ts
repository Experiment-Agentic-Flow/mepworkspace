import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from '../../../test-helper';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { BaseModalData } from '../base-modal-data';
import { BsSimpleModalComponent } from './bs-simple-modal.component';

describe(BsSimpleModalComponent.name, () => {
  let component: BsSimpleModalComponent;
  let fixture: ComponentFixture<BsSimpleModalComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, BsSimpleModalComponent, PrimaryButtonComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsSimpleModalComponent);
    component = fixture.componentInstance;
    component.id = 'bs-simple';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('init', () => {
    it('should set all modal properties when given modal data', () => {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';
      data.title = 'Test Title';
      data.paragraphs = ['First paragraph', 'Second paragraph'];
      data.okText = 'Confirm';
      data.eventArgs = { key: 'value' };

      component.init(data);

      expect(component.modalClass).toBe('modal-lg');
      expect(component.width).toBe('560px');
      expect(component.title).toBe('Test Title');
      expect(component.paragraphs).toEqual(['First paragraph', 'Second paragraph']);
      expect(component.okText).toBe('Confirm');
      expect(component.eventArgs).toEqual({ key: 'value' });
    });
  });

  describe('onOk', () => {
    it('should emit okClicked with eventArgs and call hide when ok is clicked', () => {
      const data = new BaseModalData();
      data.eventArgs = { id: 42 };
      component.init(data);

      const emitSpy = jest.spyOn(component.okClicked, 'emit');
      const hideSpy = jest.spyOn(component as any, 'hide');
      component.onOk();

      expect(emitSpy).toHaveBeenCalledWith({ id: 42 });
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit okClicked with undefined eventArgs and call hide when no eventArgs were set', () => {
      const emitSpy = jest.spyOn(component.okClicked, 'emit');
      const hideSpy = jest.spyOn(component as any, 'hide');
      component.onOk();

      expect(emitSpy).toHaveBeenCalledWith(undefined);
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('show', () => {
    it('should render required UI elements with correct title, paragraphs and button text when initialized', () => {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';
      data.title = 'Title';
      data.paragraphs = ['Paragraph'];
      data.okText = 'OK';

      component.init(data);
      component.show();

      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      expect(
        helper.mustHaveIds([
          component.id,
          `title-${component.id}`,
          `paragraphs-${component.id}`,
          `buttons-${component.id}`,
        ])
      ).toEqual([]);

      const titleEl = helper.getElementById(`title-${component.id}`);
      expect(titleEl?.textContent?.trim()).toBe('Title');

      const paragraphsEl = helper.getElementById(`paragraphs-${component.id}`);
      expect(paragraphsEl?.textContent).toContain('Paragraph');

      const buttonEl = helper.getElementById(`ok-${component.id}Button`);
      expect(buttonEl?.textContent?.trim()).toBe('OK');
    });

    it('should focus the ok button after a timeout when show is called', () => {
      jest.useFakeTimers();
      const button = document.getElementById(`ok-${component.id}Button`) as HTMLInputElement;
      const focusSpy = jest.spyOn(button, 'focus');

      component.show();
      jest.runAllTimers();

      expect(focusSpy).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
