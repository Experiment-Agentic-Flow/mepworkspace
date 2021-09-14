import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';

import { WbsExtendedSelectionComponent } from './wbs-extended-selection.component';

describe('WbsExtendedSelectionComponent', () => {
  let component: WbsExtendedSelectionComponent;
  let fixture: ComponentFixture<WbsExtendedSelectionComponent>;

  const wbsFacadeStub = <any>{
    get customerWbsNodes$() {
      return of([]);
    },
  };

  const wbsStateService: WbsStateService = <any>{
    get estimateWbsTreeList$() {
      return EMPTY;
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        WbsSelectionGridColumnDefinition,
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onManageWbsClicked', () => {
    it('should emit onManageWbsOptionClicked', () => {
      spyOn(component.onManageWbsOptionClicked, 'emit');
      component.onManageWbsClicked();
      expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalledWith();
    });
  });
});
