import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffSearchComponent } from './takeoff-search.component';

describe('TakeoffSearchComponent', () => {
  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [TakeoffSearchComponent, MockComponent(ContentSearchComponent)],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Search configuration', () => {
    it('should add the configured provider search configs', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.componentInstance.providerConfigs = [{ providerKey: 'provider-key' }] as any[];
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers[0].providerKey).toEqual('provider-key');
    });

    it('should configure the translated search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('en.coreTakeoffFeature.takeoffSearch.addTakeoffButton');
    });
  });

  describe('Takeoff Item selected', () => {
    it('should notify consumers that an item was selected for takeoff', () => {
      const options = {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: 'provider-key',
              data: [
                {
                  id: 'item-id',
                },
              ],
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const takeoffClickedSpy = spyOn(fixture.componentInstance.takeoffClicked, 'emit');

      fixture.componentInstance.onContentSearchReady(options as any);

      expect(takeoffClickedSpy).toHaveBeenCalledWith({ providerKey: 'provider-key', item: { id: 'item-id' }});
    });
  });
});
