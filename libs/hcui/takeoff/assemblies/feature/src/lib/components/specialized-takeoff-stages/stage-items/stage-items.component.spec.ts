import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { StageItemsComponent } from './stage-items.component';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();
describe('StageItemsComponent', () => {
  let fixture: ComponentFixture<StageItemsComponent>;
  let component: StageItemsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StageItemsComponent],
      providers: [{ provide: AssemblyFacade, useValue: null }],
    }).compileComponents();
  });

  function setup(assemblyFacadeMock: any): void {
    TestBed.overrideProvider(AssemblyFacade, { useValue: assemblyFacadeMock });
    fixture = TestBed.createComponent(StageItemsComponent);
    component = fixture.componentInstance;
  }

  it('should return accessories items when stage type is accessories', async () => {
    const assemblyFacadeMock = {
      specializedAccessoriesItems: signal([
        {
          id: 'acc-1',
          contentType: 'item' as const,
          description: 'Accessory item',
          category: AssemblyCategory.SpecializedAccessories,
        },
      ]),
      specializedWiringItems: signal([]),
    };

    setup(assemblyFacadeMock);

    fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
    fixture.detectChanges();

    expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedAccessoriesItems());
  });

  it('should return wiring items when stage type is wiring', async () => {
    const assemblyFacadeMock = {
      specializedAccessoriesItems: signal([]),
      specializedWiringItems: signal([
        {
          id: 'wire-1',
          contentType: 'assembly' as const,
          description: 'Wiring assembly',
          category: AssemblyCategory.SpecializedWiring,
        },
      ]),
    };

    setup(assemblyFacadeMock);

    fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
    fixture.detectChanges();

    expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedWiringItems());
  });
});
