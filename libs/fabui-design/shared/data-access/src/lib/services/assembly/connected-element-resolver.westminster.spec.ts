import { TestBed } from '@angular/core/testing';
import * as westminsterFixtureJson from './__fixtures__/westminster-connectivity.json';
import { ConnectedElementResolverService } from './connected-element-resolver.service';
import { ConnectivityIndexService } from './connectivity-index.service';
import { ViewerIntegrationService } from './viewer-integration.service';

interface WestminsterConnectivityFixture {
  modelId: string;
  entities: Array<{ entityId: number; properties: unknown[] }>;
}

const westminsterFixture = westminsterFixtureJson as unknown as WestminsterConnectivityFixture;

describe('ConnectedElementResolverService (Westminster-shaped connectivity)', () => {
  const MODEL_ID = westminsterFixture.modelId;

  function seedLinearPipeRun(index: ConnectivityIndexService): void {
    index.indexBuilt = true;
    index.indexModelId = MODEL_ID;
    index.validEntityIds.clear();
    [100, 101, 102].forEach((id) => index.validEntityIds.add(id));
    index.entityIdToUniqueId.set(100, 'uid-100');
    index.entityIdToUniqueId.set(101, 'uid-101');
    index.entityIdToUniqueId.set(102, 'uid-102');
    index.uniqueIdToEntityId.set('uid-100', 100);
    index.uniqueIdToEntityId.set('uid-101', 101);
    index.uniqueIdToEntityId.set('uid-102', 102);
    index.connectionGraph.set(100, ['uid-101']);
    index.connectionGraph.set(101, ['uid-100', 'uid-102']);
    index.connectionGraph.set(102, ['uid-101']);
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ViewerIntegrationService,
          useValue: {
            getViewerInstance: () => ({
              getModels: () => [{ modelId: MODEL_ID, getProperties: jest.fn() }],
            }),
          },
        },
      ],
    });
  });

  it('walks forward along tier-1 connection graph', async () => {
    const resolver = TestBed.inject(ConnectedElementResolverService);
    const index = TestBed.inject(ConnectivityIndexService);
    seedLinearPipeRun(index);

    let chain = [`${MODEL_ID}-100`];
    let r = await resolver.getNextConnectedElements(chain, 'forward', chain);
    expect(r.elements).toEqual([`${MODEL_ID}-101`]);
    expect(r.tier).toBe(1);

    chain = [...chain, ...r.elements];
    r = await resolver.getNextConnectedElements(chain, 'forward', chain);
    expect(r.elements).toEqual([`${MODEL_ID}-102`]);
    expect(r.tier).toBe(1);
  });

  it('extractConnectionIds reads Connection IDs outside Data pset (fixture)', () => {
    const index = TestBed.inject(ConnectivityIndexService);
    const props = westminsterFixture.entities[0].properties as unknown[];
    expect(index.extractConnectionIds(props)).toContain('uid-peer-main-run');
  });

  it('extractParsedConnections merges slots across multiple psets', () => {
    const index = TestBed.inject(ConnectivityIndexService);
    const parsePoint = (_v: string) => ({ x: 0, y: 0, z: 0 });
    const parseDir = (_v: string) => ({ x: 0, y: 0, z: 1 });
    const props = westminsterFixture.entities[1].properties as unknown[];
    const parsed = index.extractParsedConnections(props as any[], parsePoint, parseDir);
    expect(parsed.length).toBeGreaterThanOrEqual(1);
    expect(parsed[0].connectedId).toBe('uid-501');
  });
});
