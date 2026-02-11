import { TestBed } from '@angular/core/testing';
import { AutoBranchingProcessor } from './auto-branching.processor';

describe('AutoBranchingProcessor', () => {
  describe('generateRoutesPerStartPoints', () => {
    it('should generate routes for each start point', async () => {
      // see unit test scenario here: https://jira.trimble.tools/secure/attachment/3714806/unit-test-scenario-00.png
      // (attachment on https://jira.trimble.tools/browse/HON-36088)

      const result = await TestBed.inject(AutoBranchingProcessor).generateRoutesPerStartPoints(
        // start point coords
        [
          { x: 0, y: 250 },
          { x: 600, y: 200 },
        ],

        // endpoint coords
        { x: 250, y: 50 },

        // pathways
        [
          {
            id: 'pathway1',
            segments: [
              {
                start: { x: 100, y: 0 },
                end: { x: 100, y: 100 },
              },
              {
                start: { x: 100, y: 100 },
                end: { x: 300, y: 100 },
              },
              {
                start: { x: 100, y: 100 },
                end: { x: 100, y: 300 },
              },
            ],
          },
          {
            id: 'pathway2',
            segments: [
              {
                start: { x: 500, y: 0 },
                end: { x: 500, y: 300 },
              },
            ],
          },
        ],

        // avoidance areas
        [
          [
            { x: 350, y: 100 }, // tl
            { x: 450, y: 100 }, // tr
            { x: 450, y: 275 }, // br
            { x: 350, y: 275 }, // bl
          ],
        ]
      );

      const expectedAllRoutes = [
        // start point 1 routes
        [
          {
            pathwayId: 'pathway1',
            startPointCoords: { x: 0, y: 250 },
            points: [
              { x: 0, y: 250 },
              { x: 100, y: 250 },
              { x: 100, y: 100 },
              { x: 250, y: 100 },
              { x: 250, y: 50 },
            ],
            distanceToPathway: 100,
            length: 450,
          },
          {
            pathwayId: 'pathway2',
            startPointCoords: { x: 0, y: 250 },
            points: [
              { x: 0, y: 250 },
              { x: 500, y: 250 },
              { x: 500, y: 50 },
              { x: 250, y: 50 },
            ],
            distanceToPathway: 500,
            length: 950,
          },
          {
            pathwayId: undefined,
            startPointCoords: { x: 0, y: 250 },
            points: [
              { x: 0, y: 250 },
              // not true route because we mocked findOrthogonalPath to return straight line
              { x: 250, y: 50 },
            ],
            distanceToPathway: undefined,
            length: expect.any(Number),
          },
        ],
        // start point 2 routes
        [
          {
            pathwayId: 'pathway1',
            startPointCoords: { x: 600, y: 200 },
            points: [
              { x: 600, y: 200 },
              // not true route because we mocked findOrthogonalPath to return straight line
              { x: 300, y: 100 },
              { x: 250, y: 100 },
              { x: 250, y: 50 },
            ],
            distanceToPathway: expect.any(Number),
            length: expect.any(Number),
          },
          {
            pathwayId: 'pathway2',
            startPointCoords: { x: 600, y: 200 },
            points: [
              { x: 600, y: 200 },
              { x: 500, y: 200 },
              { x: 500, y: 50 },
              { x: 250, y: 50 },
            ],
            distanceToPathway: 100,
            length: 500,
          },
          {
            pathwayId: undefined,
            startPointCoords: { x: 600, y: 200 },
            points: [
              { x: 600, y: 200 },
              // not true route because we mocked findOrthogonalPath to return straight line
              { x: 250, y: 50 },
            ],
            distanceToPathway: undefined,
            length: expect.any(Number),
          },
        ],
      ] as (ReturnType<AutoBranchingProcessor['generateRoutesPerStartPoints']> extends Promise<infer R>
        ? R
        : never)['allRoutes'];
      expect(result.allRoutes).toEqual(expectedAllRoutes);
      expect(result.smallestDistanceRoutes).toEqual([
        expectedAllRoutes[0][0], // start point 1 closest to pathway 1
        expectedAllRoutes[1][1], // start point 2 closest to pathway 2
      ]);
    });
  });
});
