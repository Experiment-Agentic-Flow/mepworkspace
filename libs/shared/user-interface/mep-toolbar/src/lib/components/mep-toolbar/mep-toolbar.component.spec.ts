import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxToolbarComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

import { validateDevExtremeLicense } from 'devextreme-validator';
import { MepToolbarComponent } from './mep-toolbar.component';
import { ToolbarTemplatesComponent } from './templates/toolbar-templates.component';
validateDevExtremeLicense();

describe('MepToolbarComponent', () => {
  let component: MepToolbarComponent;
  let fixture: ComponentFixture<MepToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepToolbarComponent, MockComponent(ToolbarTemplatesComponent), MockComponent(DxToolbarComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToolbarItemClicked', () => {
    it('should emit actionItemClicked', () => {
      const actionItemClickedEmitSpy = jest.spyOn(component.actionItemClicked, 'emit');

      component.onToolbarItemClicked('delete');

      expect(actionItemClickedEmitSpy).toHaveBeenCalledWith('delete');
    });
  });
});
