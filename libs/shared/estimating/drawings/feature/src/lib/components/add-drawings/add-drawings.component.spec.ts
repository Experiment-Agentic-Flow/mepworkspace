import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddDrawingsComponent } from './add-drawings.component';

describe('AddDrawingsComponent', () => {
  let component: AddDrawingsComponent;
  let fixture: ComponentFixture<AddDrawingsComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      declarations: [AddDrawingsComponent],
      imports: [TranslocoTestingModule, DxPopupModule],
      providers: [{ provide: StateService, useValue: stateService }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should take the estimate name', () => {
    stateService.selectedEstimate$ = of({ name: 'AddDrawingEstimate' } as Estimate);

    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;

    expect(component.selectedEstimateName).toEqual('AddDrawingEstimate');
  });

  describe('cancelAddDrawingsModal', () => {
    it('should close the Add Drawings modal', () => {
      const emit = spyOn(component.close, 'emit');

      component.cancelAddDrawingsModal();

      expect(component.activeTabId).toEqual('addFromFileId');
      expect(emit).toHaveBeenCalled();
    });
  });

  describe('onTabChange', () => {
    it('should change the tab', () => {
      component.activeTabId = 'tab1';
      const event = { detail: 'tab2' };

      component.onTabChange(event);

      expect(component.activeTabId).toEqual('tab2');
    });
  });
});
