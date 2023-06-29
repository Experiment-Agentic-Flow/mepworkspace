import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

import { AutoRenameDrawingsSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AutoRenameDrawingsSelectionComponent } from './auto-rename-drawings-selection.component';

describe('AutoRenameDrawingsSelectionComponent', () => {
  beforeEach(waitForAsync(() => {
    const autoRenameDrawingsSelectionFacadeStub = MockService(AutoRenameDrawingsSelectionFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutoRenameDrawingsSelectionComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutoRenameDrawingsSelectionFacade,
          useFactory: () => autoRenameDrawingsSelectionFacadeStub,
        },
      ],
    })
      .overrideComponent(AutoRenameDrawingsSelectionComponent, {
        set: {
          providers: [
            {
              provide: AutoRenameDrawingsSelectionFacade,
              useFactory: () => autoRenameDrawingsSelectionFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit selectionCancelled when the cancel button is pressed', () => {
    const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
    spyOn(autoRenameDrawingsSelectionFacade, 'cancelClicked');
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    fixture.detectChanges();

    const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
      .nativeElement as HTMLButtonElement;
    cancelButton.click();

    expect(autoRenameDrawingsSelectionFacade.cancelClicked).toHaveBeenCalled();
  });
});
