import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  HcuiTakeoffCoreFeatureModule,
  TakeoffPricingAndLaborComponent
} from '@hcworkspace/hcui/takeoff/core/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockRender, MockService, ngMocks } from 'ng-mocks';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyEditorShellComponent } from './assembly-editor-shell.component';

describe('AssemblyEditorShellComponent', () => {
  let component: AssemblyEditorShellComponent;
  let fixture: ComponentFixture<AssemblyEditorShellComponent>;

  const estimatesApiMock = MockService(EstimatesApi);

  beforeEach(async () => {
    jest.clearAllMocks();

    // Initialize mocks with minimal default values to satisfy the component's initialization dependencies.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    estimatesApiMock.currency = signal('');

    await TestBed.configureTestingModule({
      imports: [
        AssemblyEditorShellComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: EstimatesApi, useValue: estimatesApiMock }],
    })
      .overrideComponent(AssemblyEditorShellComponent, {
        remove: {
          imports: [HcuiTakeoffCoreFeatureModule, AssemblyItemSearchComponent, AssemblyItemsGridComponent],
        },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockComponent(AssemblyItemSearchComponent),
            MockComponent(AssemblyItemsGridComponent),
          ],
        },
      })
      .compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(AssemblyEditorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('Projected header content', () => {
    it('should project header content into assembly-header slot', () => {
      const fixture = MockRender(
        `
          <mep-assembly-editor-shell>
            <div assembly-header data-testid="projected-header">Custom Header Content</div>
          </mep-assembly-editor-shell>
        `,
        {},
        {
          providers: [{ provide: EstimatesApi, useValue: estimatesApiMock }],
        }
      );

      const projectedHeader = ngMocks.find('[data-testid="projected-header"]');

      expect(projectedHeader.nativeElement.textContent).toContain('Custom Header Content');
    });
  });

  describe('Assembly items', () => {
    it('should render assembly items grid component', () => {
      createComponent();

      const assemblyItemsComponent = fixture.debugElement.query(By.directive(AssemblyItemsGridComponent));

      expect(assemblyItemsComponent).toBeTruthy();
    });
  });

  describe('Assembly item search', () => {
    it('should initially hide the assembly item search', () => {
      createComponent();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchComponent).toBeNull();
    });

    it('should show assembly item search when add item is clicked', () => {
      createComponent();

      // Trigger the add item click
      const assemblyItemsComponent = fixture.debugElement.query(By.directive(AssemblyItemsGridComponent));
      assemblyItemsComponent.componentInstance.addItemClicked.emit();
      fixture.detectChanges();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchComponent).toBeTruthy();
    });

    it('should hide assembly item search when close event is emitted', () => {
      createComponent();

      // Show the search
      component.onAddAssemblyItemClicked();
      fixture.detectChanges();

      // Get the search component and emit its close event
      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));
      searchComponent.componentInstance.closeAssemblyItemSearch.emit();
      fixture.detectChanges();

      // Verify it's now hidden
      const searchAfterClose = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchAfterClose).toBeNull();
    });
  });

  describe('Pricing and labor', () => {
    it('should render pricing and labor component', () => {
      createComponent();
      const pricingComponent = fixture.debugElement.query(By.directive(TakeoffPricingAndLaborComponent));
      expect(pricingComponent).toBeTruthy();
    });

    it('should pass the estimate currency to the pricing and labor component', () => {
      const expectedCurrency = 'USD';
      estimatesApiMock.currency = signal(expectedCurrency);

      createComponent();
      const pricingComponent = fixture.debugElement.query(By.directive(TakeoffPricingAndLaborComponent));

      expect(pricingComponent.componentInstance.currency).toBe(expectedCurrency);
    });

    it('should configure pricing component to hide price and labor quantity', () => {
      createComponent();

      const pricingComponent = fixture.debugElement.query(By.directive(TakeoffPricingAndLaborComponent));

      expect(pricingComponent.componentInstance.showPriceQuantity).toBe(false);
      expect(pricingComponent.componentInstance.showLaborQuantity).toBe(false);
    });
  });
});
