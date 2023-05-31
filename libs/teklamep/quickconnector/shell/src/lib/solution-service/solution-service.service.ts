/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ElementCategory, NodeSolution, UniqueArticleData } from '../util/element-model';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { UserConfig } from '../user-config/user-config';
import { QuickConnectorConfig, UserConfig as SharedUserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class SolutionService {
  private nsApiUrl: string;
  constructor(
    private client: HttpClient,
    private readonly handlerService: ErrorHandlerService,
    private translocoService: TranslocoService,
    @Inject('nsApiUrl') nsApiUrl: string
  ) {
    this.nsApiUrl = nsApiUrl;
  }

  getSolutions(): Observable<NodeSolution[]> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    //Undefined node
    if (
      (SharedUserConfig.getPortalConfig<QuickConnectorConfig>()?.dtoNodeJson ?? UserConfig.GetDtoNodeJson) == undefined
    ) {
      return this.client
        .post(this.nsApiUrl, undefined, httpOptions)
        .pipe(map((response) => this.mapSolutions(response)));
    }

    const nodes =
      SharedUserConfig.getPortalConfig<QuickConnectorConfig>()?.dtoNodeJson ?? JSON.parse(UserConfig.GetDtoNodeJson);

    // use this for testing
    // eslint-disable-next-line max-len

    // only direct connection
    // eslint-disable-next-line max-len
    // const node ='[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[],\"Id\":\"822bf941-9350-41b2-abe3-3f969ee2e500.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":1.2246063538223773E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12},\"diameter\":28.0,\"connectionType\":15,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"822bf941-9350-41b2-abe3-3f969ee2e500\",\"PropertySet\":{\"category\":1,\"trimbleId\":\"40824178-a488-44dc-9195-2eeb71e28bb0\",\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"2\",\"ConnectionIds\":[],\"Id\":\"8f320c80-9083-4a84-b613-a4ae9322c818.1\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":-1.2246467991473532E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12},\"diameter\":28.0,\"connectionType\":13,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"8f320c80-9083-4a84-b613-a4ae9322c818\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"c43ed110-dad6-489c-8326-b07b2d476655\",\"pipeLength\":270.09364071074015,\"isInputElement\":true}}],\"Id\":\"1a2982b3-7dd9-46c3-9ee7-3e807fe0b675\",\"PropertySet\":{\"productLines\":[\"aaff56db-106d-4449-9b97-4131d94db27c\",\"aaff56db-106d-4449-9b97-4131d94db27c\"],\"intersectionPoint\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12}}}]';
    // eslint-disable-next-line max-len
    // const response = '{\"Solutions\":[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[\"895eda57-58b1-4809-ad9d-8e2fe9bef2d1\"],\"Id\":\"822bf941-9350-41b2-abe3-3f969ee2e500.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":1.2246063538223773E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12},\"diameter\":28.0,\"connectionType\":15,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"822bf941-9350-41b2-abe3-3f969ee2e500\",\"PropertySet\":{\"category\":1,\"trimbleId\":\"40824178-a488-44dc-9195-2eeb71e28bb0\",\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"2\",\"ConnectionIds\":[\"895eda57-58b1-4809-ad9d-8e2fe9bef2d1\"],\"Id\":\"8f320c80-9083-4a84-b613-a4ae9322c818.1\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":-1.2246467991473532E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12},\"diameter\":28.0,\"connectionType\":13,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"8f320c80-9083-4a84-b613-a4ae9322c818\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"c43ed110-dad6-489c-8326-b07b2d476655\",\"pipeLength\":270.09364071074015,\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"2\"},{\"$ref\":\"1\"}],\"Id\":\"895eda57-58b1-4809-ad9d-8e2fe9bef2d1\",\"PropertySet\":{}}],\"Id\":\"a791c2d0-20dd-4276-ac8c-b0235b7668bf\",\"PropertySet\":{}}],\"Id\":\"1a2982b3-7dd9-46c3-9ee7-3e807fe0b675\",\"PropertySet\":{\"productLines\":[\"aaff56db-106d-4449-9b97-4131d94db27c\",\"aaff56db-106d-4449-9b97-4131d94db27c\"],\"intersectionPoint\":{\"X\":10024.298413653842,\"Y\":6632.9446566615625,\"Z\":-3.637978807091713E-12}}}';

    // resp 200 no solutions
    // eslint-disable-next-line max-len
    // const node = '[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[],\"Id\":\"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee.1\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":6.1230317691118863E-17,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":11700.963109289465,\"Y\":7185.6560783378227,\"Z\":-3.637978807091713E-12},\"diameter\":32.0,\"connectionType\":15,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"d9a732fc-3fe9-4136-a0cf-7edcaffb00ee\",\"PropertySet\":{\"category\":1,\"trimbleId\":\"e2b098d5-798c-4c42-b191-7c37109ba430\",\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"2\",\"ConnectionIds\":[],\"Id\":\"4c1b879f-da4c-4182-b4c2-f284b05ba35a.1\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":11700.963109289465,\"Y\":7185.6560783378227,\"Z\":-3.637978807091713E-12},\"diameter\":28.0,\"connectionType\":13,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"4c1b879f-da4c-4182-b4c2-f284b05ba35a\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"c43ed110-dad6-489c-8326-b07b2d476655\",\"pipeLength\":249.17127752469241,\"isInputElement\":true}}],\"Id\":\"8a080506-2250-492d-b5a7-8b8d7c208a15\",\"PropertySet\":{\"productLines\":[\"aaff56db-106d-4449-9b97-4131d94db27c\",\"aaff56db-106d-4449-9b97-4131d94db27c\"],\"intersectionPoint\":{\"X\":11700.963109289465,\"Y\":7185.6560783378227,\"Z\":-3.637978807091713E-12}}}]';
    // eslint-disable-next-line max-len
    // const response = '{\"Solutions\":[],\"Id\":\"8a080506-2250-492d-b5a7-8b8d7c208a15\",\"PropertySet\":{\"productLines\":[\"aaff56db-106d-4449-9b97-4131d94db27c\",\"aaff56db-106d-4449-9b97-4131d94db27c\"],\"intersectionPoint\":{\"X\":11700.963109289465,\"Y\":7185.6560783378227,\"Z\":-3.637978807091713E-12}}}';
    // resp 400
    // const nodeDefinition = '{stringToFail}';

    // resp 200 all empty
    // const nodeDefinition = '{}';
    // const node = '{}';

    // resp with direct connection and other solutions
    // eslint-disable-next-line max-len
    // const node = '[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":790.00000000000023,\"Y\":-25.000000000000167,\"Z\":185.00000000000009},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"8d6ea23d-ab62-45ee-87a0-e56dfc0a51a3\",\"pipeLength\":360.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"2\",\"ConnectionIds\":[],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":-2.8327492261615017E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":750.00000000000023,\"Y\":-25.000000000000206,\"Z\":185.00000000000003},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f\",\"PropertySet\":{\"category\":0,\"trimbleId\":\"5c1c3716-87e9-47d7-af4f-e8ca9155513c\",\"isInputElement\":true}}],\"Id\":\"a512ee69-ad75-4b36-87d8-83a8118778e7\",\"PropertySet\":{\"productLines\":[\"39a9f6b8-6e0b-47a2-adf8-54da0a038ad9\",\"60523d4a-da1a-4a69-a86e-d1f4bed8c369\"],\"intersectionPoint\":{\"X\":770.00000000000023,\"Y\":-25.000000000000185,\"Z\":185.00000000000006}}}]';
    // eslint-disable-next-line max-len
    // const response = '{\"Solutions\":[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[\"34d68b14-aff5-40ea-b885-4e2113ab3545\"],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":790.00000000000023,\"Y\":-25.000000000000167,\"Z\":185.00000000000009},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"8d6ea23d-ab62-45ee-87a0-e56dfc0a51a3\",\"pipeLength\":360.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"2\",\"ConnectionIds\":[\"34d68b14-aff5-40ea-b885-4e2113ab3545\"],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":-2.8327492261615017E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":750.00000000000023,\"Y\":-25.000000000000206,\"Z\":185.00000000000003},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f\",\"PropertySet\":{\"category\":0,\"trimbleId\":\"5c1c3716-87e9-47d7-af4f-e8ca9155513c\",\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"2\"},{\"$ref\":\"1\"}],\"Id\":\"34d68b14-aff5-40ea-b885-4e2113ab3545\",\"PropertySet\":{}}],\"Id\":\"f54aefb2-aaf4-4f4f-beb2-3af22ba89d5c\",\"PropertySet\":{}},{\"Elements\":[{\"Connectors\":[{\"$id\":\"3\",\"ConnectionIds\":[\"3c09b07d-4d77-4250-93fe-93c42f237df5\"],\"Id\":\"f632faf7-d414-4ec3-b7c9-d211fa858e82\",\"PropertySet\":{\"connectionType\":9,\"diameter\":21.3,\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0}}},{\"$id\":\"4\",\"ConnectionIds\":[\"9ff70865-0141-4f45-92ca-a72016e7aac8\"],\"Id\":\"f13dd0cb-ba13-4776-a0cc-a04a21ff7ab9\",\"PropertySet\":{\"connectionType\":9,\"diameter\":21.3,\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0}}}],\"Id\":\"7997cfc9-29bc-4adf-929d-d360c80b179e\",\"PropertySet\":{\"category\":4,\"isMainElement\":true,\"length1\":0.0,\"length2\":10.0,\"trimbleId\":\"e3a539b7-6070-480c-a32c-3a7c33da2bc7\"}},{\"Connectors\":[{\"$id\":\"5\",\"ConnectionIds\":[\"3c09b07d-4d77-4250-93fe-93c42f237df5\"],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":790.00000000000023,\"Y\":-25.000000000000167,\"Z\":185.00000000000009},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"8d6ea23d-ab62-45ee-87a0-e56dfc0a51a3\",\"pipeLength\":360.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"6\",\"ConnectionIds\":[\"9ff70865-0141-4f45-92ca-a72016e7aac8\"],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":-2.8327492261615017E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":750.00000000000023,\"Y\":-25.000000000000206,\"Z\":185.00000000000003},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f\",\"PropertySet\":{\"category\":0,\"trimbleId\":\"5c1c3716-87e9-47d7-af4f-e8ca9155513c\",\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"3\"},{\"$ref\":\"5\"}],\"Id\":\"3c09b07d-4d77-4250-93fe-93c42f237df5\",\"PropertySet\":{}},{\"Connectors\":[{\"$ref\":\"4\"},{\"$ref\":\"6\"}],\"Id\":\"9ff70865-0141-4f45-92ca-a72016e7aac8\",\"PropertySet\":{}}],\"Id\":\"c99fe50f-caa3-4209-b764-2105075b2f11\",\"PropertySet\":{}},{\"Elements\":[{\"Connectors\":[{\"$id\":\"7\",\"ConnectionIds\":[\"42a00d9f-c6cb-4bef-9b35-3f0ee0f6763d\"],\"Id\":\"9b661beb-bdde-4bca-b2c0-3a7851698301\",\"PropertySet\":{\"connectionType\":9,\"diameter\":21.3,\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0}}},{\"$id\":\"8\",\"ConnectionIds\":[\"c8d8bca0-d815-442c-a883-837f198027aa\"],\"Id\":\"27ed2b3e-be18-44d2-a894-20701fe04ea0\",\"PropertySet\":{\"connectionType\":9,\"diameter\":21.3,\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0}}}],\"Id\":\"30c99cf3-24d2-4903-aeb1-145f8976d1dd\",\"PropertySet\":{\"category\":4,\"isMainElement\":true,\"length1\":0.0,\"length2\":10.0,\"trimbleId\":\"8f0cbfb7-d658-494c-90b4-41a9bef409da\"}},{\"Connectors\":[{\"$id\":\"9\",\"ConnectionIds\":[\"42a00d9f-c6cb-4bef-9b35-3f0ee0f6763d\"],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":790.00000000000023,\"Y\":-25.000000000000167,\"Z\":185.00000000000009},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"8d6ea23d-ab62-45ee-87a0-e56dfc0a51a3\",\"pipeLength\":360.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"10\",\"ConnectionIds\":[\"c8d8bca0-d815-442c-a883-837f198027aa\"],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":-2.8327492261615017E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":750.00000000000023,\"Y\":-25.000000000000206,\"Z\":185.00000000000003},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f\",\"PropertySet\":{\"category\":0,\"trimbleId\":\"5c1c3716-87e9-47d7-af4f-e8ca9155513c\",\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"7\"},{\"$ref\":\"9\"}],\"Id\":\"42a00d9f-c6cb-4bef-9b35-3f0ee0f6763d\",\"PropertySet\":{}},{\"Connectors\":[{\"$ref\":\"8\"},{\"$ref\":\"10\"}],\"Id\":\"c8d8bca0-d815-442c-a883-837f198027aa\",\"PropertySet\":{}}],\"Id\":\"96cfd382-ce46-41eb-9551-7af17cf7ba6b\",\"PropertySet\":{}},{\"Elements\":[{\"Connectors\":[{\"$id\":\"11\",\"ConnectionIds\":[\"45f23813-7373-4c4a-867b-48f25303a52d\"],\"Id\":\"7cbe7103-0508-4517-b2b4-8e45e28e9cfb\",\"PropertySet\":{\"connectionType\":30,\"diameter\":21.3,\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0}}},{\"$id\":\"12\",\"ConnectionIds\":[\"c2c6797c-cfb6-4f76-a3e7-05ca9f86aac5\"],\"Id\":\"401fad80-fc86-421d-b7f1-ea46397d29e4\",\"PropertySet\":{\"connectionType\":30,\"diameter\":21.3,\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0}}}],\"Id\":\"0054d59b-3877-4074-b14b-83a2b8a30e36\",\"PropertySet\":{\"category\":4,\"isMainElement\":true,\"length1\":0.0,\"length2\":22.0,\"trimbleId\":\"c9ae0729-d41f-47ce-9607-0cc2b7305c04\"}},{\"Connectors\":[{\"$id\":\"13\",\"ConnectionIds\":[\"45f23813-7373-4c4a-867b-48f25303a52d\"],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":790.00000000000023,\"Y\":-25.000000000000167,\"Z\":185.00000000000009},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"5c7c2faf-50c8-4c08-b25b-ff333c5b9d74\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"8d6ea23d-ab62-45ee-87a0-e56dfc0a51a3\",\"pipeLength\":360.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"14\",\"ConnectionIds\":[\"c2c6797c-cfb6-4f76-a3e7-05ca9f86aac5\"],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f.0\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":-2.8327492261615017E-16,\"Z\":6.123233995736766E-17},\"origin\":{\"X\":750.00000000000023,\"Y\":-25.000000000000206,\"Z\":185.00000000000003},\"diameter\":21.3,\"connectionType\":8,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"c0cd9470-a71d-4167-97f0-61d3addba93f\",\"PropertySet\":{\"category\":0,\"trimbleId\":\"5c1c3716-87e9-47d7-af4f-e8ca9155513c\",\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"11\"},{\"$ref\":\"13\"}],\"Id\":\"45f23813-7373-4c4a-867b-48f25303a52d\",\"PropertySet\":{}},{\"Connectors\":[{\"$ref\":\"12\"},{\"$ref\":\"14\"}],\"Id\":\"c2c6797c-cfb6-4f76-a3e7-05ca9f86aac5\",\"PropertySet\":{}}],\"Id\":\"42d87e69-b3cc-46dc-b45a-0ab8fce18923\",\"PropertySet\":{}}],\"Id\":\"a512ee69-ad75-4b36-87d8-83a8118778e7\",\"PropertySet\":{\"productLines\":[\"39a9f6b8-6e0b-47a2-adf8-54da0a038ad9\",\"60523d4a-da1a-4a69-a86e-d1f4bed8c369\"],\"intersectionPoint\":{\"X\":770.00000000000023,\"Y\":-25.000000000000185,\"Z\":185.00000000000006}}}';

    // resp 200 with solutions
    // eslint-disable-next-line max-len
    // const node = '[{ "Elements":[{"$id": "2","Connectors": [{"$id": "3","ConnectionIds": [],"Id": "76a4474c-a1e9-4a73-8ba4-40278fbedb9d","PropertySet": {"diameter": 52.0, "systemType": "systemType", "connectionType": 13, "direction": { "X": 0.0, "Y": 1.0, "Z": 0.0 }, "origin": { "X": 500.0, "Y": 0.0, "Z": 0.0 } } } ], "Id": "2b3d01a4-9f4b-4288-a39c-e4cdfdb11aa5", "PropertySet": {"category": 9, "pipeLength": 500.0 }}, {"$id": "4", "Connectors": [{"$id": "5","ConnectionIds": [],"Id": "b7702cdc-90c9-41e6-8172-2b90e7638fa5","PropertySet": { "diameter": 52.0,"connectionType": 13, "systemType": "systemType", "direction": { "X": 1.0, "Y": 0.0, "Z": 0.0 }, "origin": {  "X": 500.0,  "Y": 0.0, "Z": 0.0  } } } ], "Id": "8af889be-4273-4c79-b7bf-c65e369af028", "PropertySet": { "category": 9, "pipeLength": 400.0} }  ],"Id": "ef7402ad-1243-4e86-bcb7-d9052dacfbf9", "PropertySet": {"intersectionPoint": { "X": 500,"Y": 0,"Z": 0 },"productLines": [ "aaff56db-106d-4449-9b97-4131d94db27c" ]}}]';
    // eslint-disable-next-line max-len
    // const response = '{\"Solutions\":[{\"Elements\":[{\"Connectors\":[{\"$id\":\"1\",\"ConnectionIds\":[\"7f639d8d-df55-4ecb-adcf-c35dd6e24f46\"],\"Id\":\"ce0bdc70-1252-40c3-a560-6150c6645bd2\",\"PropertySet\":{\"connectionType\":1,\"diameter\":168.3,\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0}}},{\"$id\":\"2\",\"ConnectionIds\":[\"5bb0a699-7f0f-4c8e-8ced-4c813fa1a452\"],\"Id\":\"ffb403b8-b0bc-4170-bf47-7000ba859b99\",\"PropertySet\":{\"connectionType\":1,\"diameter\":114.3,\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0}}}],\"Id\":\"83087e2f-495e-4d00-a9ce-4798774c2c05\",\"PropertySet\":{\"category\":12,\"isMainElement\":true,\"length1\":0.0,\"length2\":140.0,\"trimbleId\":\"138b51a4-57e2-463d-ae0f-6a7347d5f2ad\"}},{\"Connectors\":[{\"$id\":\"3\",\"ConnectionIds\":[\"7f639d8d-df55-4ecb-adcf-c35dd6e24f46\"],\"Id\":\"072ae59a-81d4-4c4a-be9f-d44b4da0771f.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0},\"origin\":{\"X\":21103.863382107134,\"Y\":30311.493230646873,\"Z\":0.0},\"diameter\":168.3,\"connectionType\":1,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"072ae59a-81d4-4c4a-be9f-d44b4da0771f\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"9ab2f733-0ad0-4178-ade5-ecb8126788ab\",\"pipeLength\":950.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"4\",\"ConnectionIds\":[\"5bb0a699-7f0f-4c8e-8ced-4c813fa1a452\"],\"Id\":\"01ce58ea-1c23-4dbb-b420-f293efa1b3a3.1\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0},\"origin\":{\"X\":21059.606046562691,\"Y\":30311.493230646873,\"Z\":0.0},\"diameter\":114.3,\"connectionType\":1,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"01ce58ea-1c23-4dbb-b420-f293efa1b3a3\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"84a309eb-65c1-44a7-92df-0987c4ea89fb\",\"pipeLength\":1900.0,\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"1\"},{\"$ref\":\"3\"}],\"Id\":\"7f639d8d-df55-4ecb-adcf-c35dd6e24f46\",\"PropertySet\":{}},{\"Connectors\":[{\"$ref\":\"2\"},{\"$ref\":\"4\"}],\"Id\":\"5bb0a699-7f0f-4c8e-8ced-4c813fa1a452\",\"PropertySet\":{}}],\"Id\":\"c59fed9b-3695-4145-abac-9710b27c0abf\",\"PropertySet\":{}},{\"Elements\":[{\"Connectors\":[{\"$id\":\"5\",\"ConnectionIds\":[\"ca53e64f-54d3-4915-bfdc-ab25353356d3\"],\"Id\":\"28309e5d-16ca-42b7-b8b2-7edce12f1bf4\",\"PropertySet\":{\"connectionType\":1,\"diameter\":168.3,\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0}}},{\"$id\":\"6\",\"ConnectionIds\":[\"6e681884-6ff5-44a8-b1c9-016c6c89edea\"],\"Id\":\"cbb6a4df-ab85-4a7f-8a24-4fa5484b4794\",\"PropertySet\":{\"connectionType\":1,\"diameter\":114.3,\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0}}}],\"Id\":\"4123933f-108b-4b2e-a29f-c756f075ec0e\",\"PropertySet\":{\"category\":12,\"isMainElement\":true,\"length1\":0.0,\"length2\":140.0,\"trimbleId\":\"8274c848-e1c9-42ce-a8db-6de01a47b0cc\"}},{\"Connectors\":[{\"$id\":\"7\",\"ConnectionIds\":[\"ca53e64f-54d3-4915-bfdc-ab25353356d3\"],\"Id\":\"072ae59a-81d4-4c4a-be9f-d44b4da0771f.0\",\"PropertySet\":{\"direction\":{\"X\":-1.0,\"Y\":0.0,\"Z\":0.0},\"origin\":{\"X\":21103.863382107134,\"Y\":30311.493230646873,\"Z\":0.0},\"diameter\":168.3,\"connectionType\":1,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"072ae59a-81d4-4c4a-be9f-d44b4da0771f\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"9ab2f733-0ad0-4178-ade5-ecb8126788ab\",\"pipeLength\":950.0,\"isInputElement\":true}},{\"Connectors\":[{\"$id\":\"8\",\"ConnectionIds\":[\"6e681884-6ff5-44a8-b1c9-016c6c89edea\"],\"Id\":\"01ce58ea-1c23-4dbb-b420-f293efa1b3a3.1\",\"PropertySet\":{\"direction\":{\"X\":1.0,\"Y\":0.0,\"Z\":0.0},\"origin\":{\"X\":21059.606046562691,\"Y\":30311.493230646873,\"Z\":0.0},\"diameter\":114.3,\"connectionType\":1,\"connectorType\":1,\"systemType\":\"\"}}],\"Id\":\"01ce58ea-1c23-4dbb-b420-f293efa1b3a3\",\"PropertySet\":{\"category\":9,\"trimbleId\":\"84a309eb-65c1-44a7-92df-0987c4ea89fb\",\"pipeLength\":1900.0,\"isInputElement\":true}}],\"Connections\":[{\"Connectors\":[{\"$ref\":\"5\"},{\"$ref\":\"7\"}],\"Id\":\"ca53e64f-54d3-4915-bfdc-ab25353356d3\",\"PropertySet\":{}},{\"Connectors\":[{\"$ref\":\"6\"},{\"$ref\":\"8\"}],\"Id\":\"6e681884-6ff5-44a8-b1c9-016c6c89edea\",\"PropertySet\":{}}],\"Id\":\"13ff2f07-f586-4369-a9b9-d2b195c7e16b\",\"PropertySet\":{}}],\"Id\":\"992c5727-c39e-461a-9c93-269f672c9758\",\"PropertySet\":{\"productLines\":[\"39a9f6b8-6e0b-47a2-adf8-54da0a038ad9\",\"39a9f6b8-6e0b-47a2-adf8-54da0a038ad9\"],\"intersectionPoint\":{\"X\":21081.734714334911,\"Y\":30311.493230646873,\"Z\":0.0}}}';

    //Backwards compatibility (single node)
    if (!Array.isArray(nodes)) {
      return this.client.post(this.nsApiUrl, nodes, httpOptions).pipe(map((response) => this.mapSolutions([response])));
    }

    const requests = [];

    //Combine the possible multiple requests (saddle case)
    nodes.forEach((node) => {
      const request = this.client.post(this.nsApiUrl, node, httpOptions).pipe(
        map((response) => response),
        catchError(() => {
          //If there are no solution for a particular node (404 result), return empty list
          return of([]);
        })
      );
      requests.push(request);
    });

    //Map all solutions into an observable
    return forkJoin(requests).pipe(map((response) => this.mapSolutions(response)));
  }

  mapSolutions(responses: any): NodeSolution[] {
    const nodeSolutions: NodeSolution[] = [];
    responses.forEach((response) => {
      if (Object.keys(response).length != 0) {
        response.solutions.forEach((solution) => {
          const nodeSolution = new NodeSolution();

          //Bind the node id to the solution in order to match the coressponding node in MepStructure
          solution.id = response.id;
          nodeSolution.nodeSolutionJson = JSON.stringify(solution);
          nodeSolution.uniqueArticleData = this.getUniqueArticles(solution.elements);
          nodeSolutions.push(nodeSolution);
        });
      }
    });

    if (nodeSolutions.length < 1) {
      // show error
      this.handlerService.showError(errorUtil.noDataError);
      return nodeSolutions;
    }

    //Sort the solutions based on complexity
    nodeSolutions.sort((a, b) => a.uniqueArticleData.length - b.uniqueArticleData.length);

    return nodeSolutions;
  }

  getUniqueArticles(elements: any): UniqueArticleData[] {
    const uniqueArticles: UniqueArticleData[] = [];

    // direct connection
    if (elements.length === 2) {
      const article = {
        count: 0,
        trimbleId: '',
        category: '',
        descriptionToDisplay: this.translocoService.translate('directConnection'),
        trimbnail: '',
      };
      uniqueArticles.push(article);
      return uniqueArticles;
    }
    for (const element of elements) {
      if (element.propertySet.isInputElement) {
        continue;
      }
      const a = uniqueArticles.find((art) => art.trimbleId === element.propertySet.trimbleId);
      if (a !== null && a !== undefined) {
        a.count++;
      } else {
        const article = {
          count: 1,
          trimbleId: element.propertySet.trimbleId,
          category: ElementCategory.get(element.propertySet.category),
          descriptionToDisplay: '',
          trimbnail: '',
        };
        uniqueArticles.push(article);
      }
    }
    return uniqueArticles;
  }
}
