import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

//Load all extensions as they are using .prototype
import '../src/lib/components/extensions/extensions.module';
