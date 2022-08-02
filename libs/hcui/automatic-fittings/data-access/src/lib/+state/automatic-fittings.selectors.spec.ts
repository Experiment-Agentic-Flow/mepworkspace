import { automaticFittingsQuery } from "./automatic-fittings.selectors";

describe('AutomaticFittings Selectors', () => {
    let storeState;
    beforeEach(() => {
        storeState = { automaticFittings: { nodeResponse: [] }};
    });

    it("getNodeSolverNodes() should return the value of 'nodeResponse'", () => {
        const nodeResponse = <any>[{ connectorId: '1234', bendAngle: 90 }];
        const storeState = { automaticFittings: { nodeResponse: [nodeResponse] } };
        const result = automaticFittingsQuery.getNodeSolverNodes(storeState);

        expect(result).toEqual([nodeResponse]);
    });
});
