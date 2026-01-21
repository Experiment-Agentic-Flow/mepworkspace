import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { SymbolPointToggleCellTemplateComponent } from './symbol-point-toggle-cell-template.component';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';

describe('WbsExtendedCellTemplateComponent', () => {
  let symbolPointsFacade: SymbolPointsFacade;

  let component: SymbolPointToggleCellTemplateComponent;
  let fixture: ComponentFixture<SymbolPointToggleCellTemplateComponent>;

  beforeEach(async () => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      toggleCompanySelectedSymbolPoint: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [SymbolPointToggleCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [{ provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SymbolPointToggleCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onValueChanged', () => {
    it('should toggle company selected symbol point', () => {
      createComponent();

      component.onValueChanged('testSymbolPointId', true);

      expect(symbolPointsFacade.toggleCompanySelectedSymbolPoint).toHaveBeenCalledWith('testSymbolPointId', true);
    });
  });
});
