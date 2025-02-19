import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

//Load all extensions as they are using .prototype
import '../src/lib/components/extensions/array-extensions';
import '../src/lib/components/extensions/keyboard-event-extensions';
import '../src/lib/components/extensions/mouse-event-extensions';
import '../src/lib/components/extensions/object-extensions';
import '../src/lib/components/extensions/string-extensions';
import '../src/lib/components/extensions/string-utils';

import '../../ui-common/src/lib/components/change-history/change-history-row/change-history-row'