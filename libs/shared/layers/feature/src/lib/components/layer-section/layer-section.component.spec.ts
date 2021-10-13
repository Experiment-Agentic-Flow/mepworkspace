import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { LayerSectionComponent } from './layer-section.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule } from 'ng-mocks';

describe('LayerSectionComponent', () => {
  let component: LayerSectionComponent;
  let fixture: ComponentFixture<LayerSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
      declarations: [LayerSectionComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});


