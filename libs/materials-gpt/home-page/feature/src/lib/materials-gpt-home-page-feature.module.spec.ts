// libs/materials-gpt/home-page/feature/src/lib/materials-gpt-home-page-feature.module.spec.ts
// Inline mock to avoid ESM parsing from node_modules for this spec only
jest.mock(
  '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript',
  () => ({
    __esModule: true,
    ChatUiVariants: { Minimal: 'Minimal' },
    ContentVariants: { Chat: 'Chat' },
    listenToChatUi: jest.fn(() => jest.fn()),
    CHAT_UI_URLS: {
      development: 'https://embed.dev.trimble-ai.com',
      stage: 'https://embed.stage.trimble-ai.com',
      prod: 'https://embed.ai.trimble.com',
    },
  })
);

import { TestBed, waitForAsync } from '@angular/core/testing';
import { MaterialsGptHomePageFeatureModule } from './materials-gpt-home-page-feature.module';
import { HomePageComponent } from './containers/home-page/home-page.component';

describe('MaterialsGptHomePageFeatureModule', () => {
  beforeEach(waitForAsync(async () => {
    // Keep this module test lightweight and avoid DomSanitizer/iframe side effects
    TestBed.overrideTemplate(HomePageComponent, '<div></div>');

    await TestBed.configureTestingModule({
      imports: [MaterialsGptHomePageFeatureModule],
    }).compileComponents();
  }));

  it('should import the module', () => {
    expect(MaterialsGptHomePageFeatureModule).toBeDefined();
  });
});
