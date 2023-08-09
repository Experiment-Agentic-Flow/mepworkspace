import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoFittingsComponent } from './auto-fittings.component';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';

describe('AutoFittingsComponent', () => {
  let component: AutoFittingsComponent;
  let fixture: ComponentFixture<AutoFittingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AutoFittingsComponent,
        MockComponent(AccordionComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AutoFittingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should contains mep-accordion component', () => {
    let autoFittingsSection = fixture.debugElement.query(By.directive(AccordionComponent));
    expect(autoFittingsSection).not.toBeNull();
  });
});
