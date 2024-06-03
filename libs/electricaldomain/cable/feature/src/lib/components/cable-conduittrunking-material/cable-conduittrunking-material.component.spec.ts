import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableConduittrunkingMaterialComponent } from './cable-conduittrunking-material.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableFacade, ConduitTrunkingMaterial, ConduitTrunkingMaterialOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';

describe('CableConduittrunkingMaterialComponent', () => {
  let component: CableConduittrunkingMaterialComponent;
  let fixture: ComponentFixture<CableConduittrunkingMaterialComponent>;
  let cndTrnkMatOpts : ConduitTrunkingMaterialOptions = {
    available: true,
    conduitTrunkingMaterial: {available: true, availableOptions: [], notAvailableReason: ''},
    isConduitInstMethod: true,
    notAvailableReason: ''
  }
  let cableFacade : Partial<CableFacade> = {
    conduitTrunkingMaterial$ : of(ConduitTrunkingMaterial.Metal),
    conduitTrunkingMaterialOpts$ : of(cndTrnkMatOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConduittrunkingMaterialComponent, TranslocoTestingModule.forRoot({langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }})],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CableConduittrunkingMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
