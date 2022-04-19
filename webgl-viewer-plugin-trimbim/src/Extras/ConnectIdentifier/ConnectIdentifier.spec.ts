import { Entity, IdentifierType } from "../../common";
import { UUID } from "../../UUID";
import { expect } from "chai";
import { Box3, Vector3 } from "three";
import { ConnectIdentifierResolver } from "./ConnectIdentifierResolver";
import { ConnectIdentifierBuilder } from "./ConnectIdentifierBuilder";

// ifcGuid "3W5amC3FTCFRtZxuG2VP9R"
//   is equivalent to
// msGuid "e0164c0c-0cf7-4c3d-bde3-ef84027d925b"

// msGuid: 12345678-1234-1234-1234-123456789abc
//   is equivalent to
// ifGuid: 0ID5Pu4ZGID18q4ZHMU9gy

const entityWithIfcGuid1 = {id: 3, class: "IFCclass", identifierType: IdentifierType.Guid, identifier: new UUID({ ifcGuid: "1IUceS00MY_p4pE3CtDJGp" })} as Entity;
const entityWithMsGuid = {id: 4, class: "class", identifierType: IdentifierType.Guid, identifier: new UUID({ msGuid: "12345678-1234-1234-1234-123456789abc" })} as Entity;
const entityWithIfcGuid2 = {id: 5, class: "IFCclass", identifierType: IdentifierType.Guid, identifier: new UUID({ ifcGuid: "3W5amC3FTCFRtZxuG2VP9R" })} as Entity;

const entities = [
    {id: 0, identifierType: IdentifierType.None} as Entity,
    {id: 1, identifierType: IdentifierType.None} as Entity,
    {id: 2, identifierType: IdentifierType.None} as Entity,
    entityWithIfcGuid1,
    entityWithMsGuid,
    entityWithIfcGuid2
];

const boundingBoxes = [
    new Box3(
        new Vector3(Infinity, Infinity, Infinity),
        new Vector3(-Infinity, -Infinity, -Infinity)
    ),
    new Box3(
        new Vector3(0.13381117582321167, 0.23006747663021088, 0),
        new Vector3(1.6138111352920532, 1.4100674390792847, 1.059999942779541)
    ),
    new Box3(
        new Vector3(0.33793435946056505, 0.26761582232915254, -2.203098896706421e-20),
        new Vector3(0.7979871013172158, 0.5743423460819831, 1.6654320585964983)
    ),
    undefined,
    undefined,
    undefined
];

const tolerance = 1e-03;    // fixed or adjustable?
const modelScaling = 1.0;   // should come from Connect?

describe("ConnectIdentifier", () => {

    // ConnectIdentifier relies on UUID translating Guids
    describe("ConnectIdentifier UUID Guid translation", () => {

        it("UUID(msGuid) as ifcGuid works", () => {
            const uuid = new UUID({ msGuid: "e0164c0c-0cf7-4c3d-bde3-ef84027d925b" });
            expect(uuid.ifcGuid).to.equal("3W5amC3FTCFRtZxuG2VP9R");
        });

        it("UUID(ifcGuid) as msGuid works", () => {
            const uuid = new UUID({ ifcGuid: "3W5amC3FTCFRtZxuG2VP9R" });
            expect(uuid.msGuid).to.equal("e0164c0c-0cf7-4c3d-bde3-ef84027d925b");
        });

    });

    describe("ConnectIdentifierBuilder", () => {

        it("Persistent identifier msGuid is generated correctly as ifcGuid", () => {
            const builder = new ConnectIdentifierBuilder();
            const persistentId = builder.tryGetPersistentIdentifier(entityWithMsGuid);
            expect(persistentId).to.equal("0ID5Pu4ZGID18q4ZHMU9gy");
        });

        it("Persistent identifier ifcGuid is generated correctly as ifcGuid", () => {
            const builder = new ConnectIdentifierBuilder();

            const persistentId1 = builder.tryGetPersistentIdentifier(entityWithIfcGuid1);
            expect(persistentId1).to.equal("1IUceS00MY_p4pE3CtDJGp");

            const persistentId2 = builder.tryGetPersistentIdentifier(entityWithIfcGuid2);
            expect(persistentId2).to.equal("3W5amC3FTCFRtZxuG2VP9R");
        });

        it("Persistent identifier is not generated for a non Guid identifierType (returned as undefined)", () => {
            const builder = new ConnectIdentifierBuilder();
            const entity = { id: 10, identifierType: IdentifierType.None } as Entity;
            expect(builder.tryGetPersistentIdentifier(entity)).to.be.undefined;
        });

        it("Non persistent id is generated based on bounding box", () => {
            const builder = new ConnectIdentifierBuilder();
            const nonPersistentId = builder.tryGetNonPersistentIdentifier(entities[2], boundingBoxes[2]);
            expect(nonPersistentId).to.equal("QPuEb7eg1T9R7zIdniDRP7zhjjV1Atq7ZzHZPhyJ6T83KSQzA2HiP1QcFhacpfo/");
        });

    });


    describe("ConnectIdentifierResolver", () => {

        it("Non persistent identifier is resolved", () => {
            const resolver = new ConnectIdentifierResolver();
            resolver.addEntities(entities, boundingBoxes, tolerance, modelScaling);

            // non-persistent identifiers, float value based (for backwards compatibility)
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('zAUJPs+Waz4AAAAAXZHOPxd9tD8Uroc/')).to.eql([1]);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('vAWtPvEEiT4AAAAA4khMPxoIEz/gLNU/')).to.eql([2]);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier("uwWtPvEEiT6qE9Ce4khMPxoIEz/hLNU/")).to.eql([2]);

            // non-persistent identifiers, double value based (for large coordinates)
            expect(resolver.tryGetEntityFromNonPersistentIdentifier("QPuEb7eg1T9R7zIdniDRP7zhjjV1Atq7ZzHZPhyJ6T83KSQzA2HiP1QcFhacpfo/")).to.eql([2]);
        });

        it("Resolver can be initialized incrementally", () => {
            const resolver = new ConnectIdentifierResolver();

            // added first identifier only, second identifier is not resolved, as it is not yet added to resolver
            resolver.addEntities([entities[1]], boundingBoxes, tolerance, modelScaling);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('zAUJPs+Waz4AAAAAXZHOPxd9tD8Uroc/')).to.eql([1]);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('vAWtPvEEiT4AAAAA4khMPxoIEz/gLNU/')).to.eql([]);

            // added second identifier, both are resolved now
            resolver.addEntities([entities[2]], boundingBoxes, tolerance, modelScaling);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('zAUJPs+Waz4AAAAAXZHOPxd9tD8Uroc/')).to.eql([1]);
            expect(resolver.tryGetEntityFromNonPersistentIdentifier('vAWtPvEEiT4AAAAA4khMPxoIEz/gLNU/')).to.eql([2]);
        });

        it("Non-existent ifcGuid identifier is not resolved (returned as undefined)", () => {
            const resolver = new ConnectIdentifierResolver();
            resolver.addEntities(entities, boundingBoxes, tolerance, modelScaling);

            const uuid1 = new UUID({ msGuid: "2e0cbb4d-9ecd-4b4d-9ac2-efc560aa6581" });
            expect(resolver.tryGetEntityFromPersistentIdentifier(uuid1.ifcGuid)).to.be.undefined;

            const uuid2 = new UUID({ msGuid: "88c0aad3-4a40-4882-9bb7-a2c19a3f1cf9" });
            expect(resolver.tryGetEntityFromPersistentIdentifier(uuid2.ifcGuid)).to.be.undefined;
        });

        it("Existing persistent ifcGuid identifier is resolved", () => {
            const resolver = new ConnectIdentifierResolver();
            resolver.addEntities(entities, boundingBoxes, tolerance, modelScaling);

            // persistent identifer ifcGuid is resolved
            expect(resolver.tryGetEntityFromPersistentIdentifier("1IUceS00MY_p4pE3CtDJGp")).to.equal(3);

            // persistent identifer ifcGuid is resolved
            expect(resolver.tryGetEntityFromPersistentIdentifier("3W5amC3FTCFRtZxuG2VP9R")).to.equal(5);
        });

        it("Non-existent msGuid identifier is not resolved (returned as undefined)", () => {
            const resolver = new ConnectIdentifierResolver();
            resolver.addEntities(entities, boundingBoxes, tolerance, modelScaling);

            const uuid1 = new UUID({ msGuid: "2e0cbb4d-9ecd-4b4d-9ac2-efc560aa6581" });
            expect(resolver.tryGetEntityFromPersistentIdentifier(uuid1.msGuid)).to.be.undefined;

            const uuid2 = new UUID({ msGuid: "88c0aad3-4a40-4882-9bb7-a2c19a3f1cf9" });
            expect(resolver.tryGetEntityFromPersistentIdentifier(uuid2.msGuid)).to.be.undefined;
        });

        it("Existing persistent msGuid identifier is resolved", () => {
            const resolver = new ConnectIdentifierResolver();
            resolver.addEntities(entities, boundingBoxes, tolerance, modelScaling);

            // persistent identifer (msGuid)
            expect(resolver.tryGetEntityFromPersistentIdentifier("12345678-1234-1234-1234-123456789abc")).to.equal(4);

            // persistent identifer (msGuid, originally ifcGuid)
            expect(resolver.tryGetEntityFromPersistentIdentifier("e0164c0c-0cf7-4c3d-bde3-ef84027d925b")).to.equal(5);
        });

    });

});
