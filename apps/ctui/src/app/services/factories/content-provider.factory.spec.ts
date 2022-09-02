import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { TopazCaElectricalContentProvider, TopazUsElectricalContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TopazSearchAdapter } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';


describe('ContentProviderFactory', () => {
  beforeEach(() => {

    const topazUsEleContentProvider = {
      getGridColumns() { },
    };
    const topazCaEleContentProvider = {};
    const topazSearchAdapterStub = {};
    const appSettingsFacadeStub = {
      region$: of(<any>{}),
    };

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: TopazUsElectricalContentProvider, useFactory: () => topazUsEleContentProvider },
        { provide: TopazCaElectricalContentProvider, useFactory: () => topazCaEleContentProvider },
        { provide: TopazSearchAdapter, useFactory: () => topazSearchAdapterStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the Topaz Electrical (US) provider', () => {

    const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
    topazElecContentProvider.providerKey = 'Topaz Electrical (US)';

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([topazElecContentProvider]);
  });
});
