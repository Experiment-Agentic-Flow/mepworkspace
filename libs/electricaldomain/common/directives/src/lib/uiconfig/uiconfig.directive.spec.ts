import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, RouterModule } from '@angular/router';
import { DeviceComponent } from 'electricaldomain/common/components/device';
import { supportedClientCfgs } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ProviderUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MockBuilder, MockRender } from 'ng-mocks';
import { of } from 'rxjs';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { UiconfigDirective } from './uiconfig.directive';

jest.mock('@hcworkspace/shared/platform/gainsight/util', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({})),
}));

export const providerUiConfig: ProviderUiConfig[] = supportedClientCfgs.map<ProviderUiConfig>((s) => ({
  client: s,
  loader: import(`./../../assets/i18n/uiConfig/${s}.json`)
    .then((x) => (x.default ? x.default : x))
    .catch((error) => console.log(`Loading client config for ${s} => Failed. Error:`, error)),
  alias: '',
}));

@Component({
  standalone: true, //Remove after Angular 20 update.
  selector: 'testcomphide',
  imports: [UiconfigDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div *uiconfig="value">content</div>`,
})
class TestComponentHide {
  value: string = 'cable.navigation.protection';
  public constructor() {}
}

describe('UiconfigDirective', () => {
  let activatedRoute: ActivatedRoute = {
    snapshot: {
      queryParamMap: {
        has: function (name: string): boolean {
          return true;
        },
        get: function (name: string): string | null {
          return 'nova';
        },
        getAll: function (name: string): string[] {
          return ['nova'];
        },
        keys: [],
      },
      url: [],
      params: {},
      queryParams: {},
      fragment: null,
      data: {},
      outlet: '',
      component: null,
      routeConfig: null,
      title: undefined,
      root: new ActivatedRouteSnapshot(),
      parent: null,
      firstChild: null,
      children: [],
      pathFromRoot: [],
      paramMap: {
        has: function (name: string): boolean {
          throw new Error('Function not implemented.');
        },
        get: function (name: string): string | null {
          throw new Error('Function not implemented.');
        },
        getAll: function (name: string): string[] {
          throw new Error('Function not implemented.');
        },
        keys: [],
      },
    },
    outlet: '',
    component: null,
    title: of(),
    url: of(),
    params: of(),
    queryParams: of(),
    fragment: of(),
    data: of(),
    routeConfig: null,
    root: new ActivatedRoute(),
    parent: null,
    firstChild: null,
    children: [],
    pathFromRoot: [],
    paramMap: of(),
    queryParamMap: of(),
  };
  beforeEach(async () => {
    (MockBuilder(UiconfigDirective),
      await TestBed.configureTestingModule({
        imports: [DeviceComponent, RouterModule.forRoot([]), TestComponentHide],
        providers: [
          UiConfigReaderService,
          { provide: ActivatedRoute, useValue: activatedRoute },
          provideUiConfig(...providerUiConfig),
        ],
      }).compileComponents());
  });
  it('should hide item', () => {
    const fixture = MockRender(TestComponentHide);
    expect(fixture.nativeElement.innerHTML).not.toContain('content');
  });
});
