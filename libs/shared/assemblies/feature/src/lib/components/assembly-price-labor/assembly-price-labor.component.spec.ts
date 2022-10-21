import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';

import { AssemblyPriceLaborGridComponent } from '../assembly-price-labor-grid/assembly-price-labor-grid.component';
import { AssemblyPriceLaborComponent } from './assembly-price-labor.component';

describe('AssemblyPriceLaborComponent', () => {
  let component: AssemblyPriceLaborComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssemblyPriceLaborComponent, MockComponent(AssemblyPriceLaborGridComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyPriceLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
