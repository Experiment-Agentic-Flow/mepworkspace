use std::{
    collections::{BinaryHeap, HashMap},
    vec,
};
use wasm_bindgen::prelude::wasm_bindgen;

const MARGIN: f32 = 10.0;

struct HeapNode {
    index: usize,
    priority: f32,
}

impl PartialEq for HeapNode {
    fn eq(&self, other: &Self) -> bool {
        self.index == other.index && self.priority == other.priority
    }
}

impl Eq for HeapNode {}

impl PartialOrd for HeapNode {
    fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
        // reverse order for min-heap
        // panic on NaN
        other.priority.partial_cmp(&self.priority)
    }
}

impl Ord for HeapNode {
    fn cmp(&self, other: &Self) -> std::cmp::Ordering {
        // reverse order for min-heap
        // panic on NaN
        other.priority.partial_cmp(&self.priority).unwrap()
    }
}

impl Clone for HeapNode {
    fn clone(&self) -> Self {
        HeapNode {
            index: self.index,
            priority: self.priority,
        }
    }
}

/// Returns flat x, y coords of the resulting path points
///
/// # Arguments
/// - `avoidance_areas_flat`: flat x, y coords of all avoidance area polygon points
/// - `avoidance_areas_lengths`: length of each area. for example if there are 2 areas, a triangle and a square this will be [3, 4].
#[wasm_bindgen(js_name = findOrthogonalPath)]
pub fn find_orthogonal_path(
    start_x: f32,
    start_y: f32,
    end_x: f32,
    end_y: f32,
    avoidance_areas_flat: Vec<f32>,
    avoidance_areas_lengths: Vec<i32>,
) -> Vec<f32> {
    let num_areas = avoidance_areas_lengths.len();

    let mut area_offsets = Vec::with_capacity(num_areas + 1);
    let mut prev_area_offset = 0;
    area_offsets.push(prev_area_offset);
    for i in 0..num_areas {
        let area_offset = prev_area_offset + avoidance_areas_lengths[i];
        area_offsets.push(area_offset);
        prev_area_offset = area_offset;
    }

    find_orthogonal_path_visibility_graph(
        start_x,
        start_y,
        end_x,
        end_y,
        &avoidance_areas_flat,
        &area_offsets,
        num_areas as i32,
    )
}

/// Spatial index for fast polygon lookup
struct SpatialIndex {
    cell_size: f32,
    min_x: f32,
    min_y: f32,
    num_cols: usize,
    num_rows: usize,
    /// Each cell contains indices of polygons that overlap with it
    cells: Vec<Vec<usize>>,
}

impl SpatialIndex {
    fn new(areas_flat: &[f32], area_offsets: &[i32], num_areas: i32) -> Self {
        if num_areas == 0 {
            return SpatialIndex {
                cell_size: 1.0,
                min_x: 0.0,
                min_y: 0.0,
                num_cols: 0,
                num_rows: 0,
                cells: Vec::new(),
            };
        }

        // Find bounding box of all polygons
        let mut min_x = f32::INFINITY;
        let mut min_y = f32::INFINITY;
        let mut max_x = f32::NEG_INFINITY;
        let mut max_y = f32::NEG_INFINITY;

        let total_verts = area_offsets[num_areas as usize] as usize;
        for v in 0..total_verts {
            let x = areas_flat[v * 2];
            let y = areas_flat[v * 2 + 1];
            min_x = min_x.min(x);
            min_y = min_y.min(y);
            max_x = max_x.max(x);
            max_y = max_y.max(y);
        }

        // Add margin
        min_x -= MARGIN;
        min_y -= MARGIN;
        max_x += MARGIN;
        max_y += MARGIN;

        // Choose cell size based on average polygon size
        // Aim for ~10-20 cells per dimension
        let width = max_x - min_x;
        let height = max_y - min_y;
        let cell_size = ((width + height) / 2.0 / 20.0).max(1.0);

        let num_cols = ((width / cell_size).ceil() as usize).max(1);
        let num_rows = ((height / cell_size).ceil() as usize).max(1);

        let mut cells: Vec<Vec<usize>> = vec![Vec::new(); num_cols * num_rows];

        // Insert each polygon into cells it overlaps
        for area_idx in 0..(num_areas as usize) {
            let area_start = area_offsets[area_idx] as usize;
            let area_end = area_offsets[area_idx + 1] as usize;

            // Find bounding box of this polygon
            let mut poly_min_x = f32::INFINITY;
            let mut poly_min_y = f32::INFINITY;
            let mut poly_max_x = f32::NEG_INFINITY;
            let mut poly_max_y = f32::NEG_INFINITY;

            for v in area_start..area_end {
                let x = areas_flat[v * 2];
                let y = areas_flat[v * 2 + 1];
                poly_min_x = poly_min_x.min(x);
                poly_min_y = poly_min_y.min(y);
                poly_max_x = poly_max_x.max(x);
                poly_max_y = poly_max_y.max(y);
            }

            // Find cells this polygon overlaps
            let col_start = ((poly_min_x - min_x) / cell_size).floor() as usize;
            let col_end = (((poly_max_x - min_x) / cell_size).ceil() as usize).min(num_cols);
            let row_start = ((poly_min_y - min_y) / cell_size).floor() as usize;
            let row_end = (((poly_max_y - min_y) / cell_size).ceil() as usize).min(num_rows);

            for row in row_start..row_end {
                for col in col_start..col_end {
                    cells[row * num_cols + col].push(area_idx);
                }
            }
        }

        SpatialIndex {
            cell_size,
            min_x,
            min_y,
            num_cols,
            num_rows,
            cells,
        }
    }

    /// Get polygon indices that might intersect with a segment
    fn get_candidates(&self, x1: f32, y1: f32, x2: f32, y2: f32) -> Vec<usize> {
        if self.num_cols == 0 || self.num_rows == 0 {
            return Vec::new();
        }

        let seg_min_x = x1.min(x2);
        let seg_min_y = y1.min(y2);
        let seg_max_x = x1.max(x2);
        let seg_max_y = y1.max(y2);

        // Clip to spatial index bounds
        let clipped_min_x = seg_min_x.max(self.min_x);
        let clipped_min_y = seg_min_y.max(self.min_y);
        let clipped_max_x = seg_max_x.min(self.min_x + self.num_cols as f32 * self.cell_size);
        let clipped_max_y = seg_max_y.min(self.min_y + self.num_rows as f32 * self.cell_size);

        // If segment doesn't overlap with spatial index at all, no candidates
        if clipped_min_x > clipped_max_x || clipped_min_y > clipped_max_y {
            return Vec::new();
        }

        let col_start = ((clipped_min_x - self.min_x) / self.cell_size)
            .floor()
            .max(0.0) as usize;
        // Add 1 to ensure we include the cell containing max_x (ceil + at least 1)
        let col_end = (((clipped_max_x - self.min_x) / self.cell_size).floor() as usize + 1)
            .min(self.num_cols);
        let row_start = ((clipped_min_y - self.min_y) / self.cell_size)
            .floor()
            .max(0.0) as usize;
        // Add 1 to ensure we include the cell containing max_y
        let row_end = (((clipped_max_y - self.min_y) / self.cell_size).floor() as usize + 1)
            .min(self.num_rows);

        let mut seen = vec![false; self.cells.len() / self.num_cols.max(1) + 1]; // rough upper bound
        let mut candidates = Vec::new();

        for row in row_start..row_end {
            for col in col_start..col_end {
                let cell_idx = row * self.num_cols + col;
                if cell_idx < self.cells.len() {
                    for &poly_idx in &self.cells[cell_idx] {
                        if poly_idx < seen.len() && !seen[poly_idx] {
                            seen[poly_idx] = true;
                            candidates.push(poly_idx);
                        } else if poly_idx >= seen.len() {
                            // Extend seen array if needed
                            seen.resize(poly_idx + 1, false);
                            seen[poly_idx] = true;
                            candidates.push(poly_idx);
                        }
                    }
                }
            }
        }

        candidates
    }
}

/// Optimized visibility graph algorithm with reduced node density (like TypeScript version):
/// 1. Create nodes only at start, end, and 4 inflated corners per polygon vertex
/// 2. Build sparse grid from unique X/Y coordinates of these base nodes
/// 3. Filter out grid nodes inside polygons
/// 4. Connect adjacent nodes on same row/column
/// 5. Use A* with Manhattan heuristic for faster pathfinding
fn find_orthogonal_path_visibility_graph(
    start_x: f32,
    start_y: f32,
    end_x: f32,
    end_y: f32,
    areas_flat: &[f32],
    area_offsets: &[i32],
    num_areas: i32,
) -> Vec<f32> {
    // Build spatial index for fast polygon lookups
    let spatial_index = SpatialIndex::new(areas_flat, area_offsets, num_areas);

    //
    // STEP 1 - Build "base nodes" like TypeScript version:
    // Only start, end, and 4 inflated corners per polygon vertex
    //
    let mut base_nodes: Vec<(f32, f32)> = Vec::new();
    base_nodes.push((start_x, start_y));
    base_nodes.push((end_x, end_y));

    // Add 4 corner offsets for each polygon vertex (like TypeScript)
    for area_idx in 0..(num_areas as usize) {
        let area_start = area_offsets[area_idx] as usize;
        let area_end = area_offsets[area_idx + 1] as usize;

        for v_idx in area_start..area_end {
            let vx = areas_flat[v_idx * 2];
            let vy = areas_flat[v_idx * 2 + 1];

            // 4 inflated corners around each vertex
            base_nodes.push((vx - MARGIN, vy - MARGIN));
            base_nodes.push((vx + MARGIN, vy - MARGIN));
            base_nodes.push((vx + MARGIN, vy + MARGIN));
            base_nodes.push((vx - MARGIN, vy + MARGIN));
        }
    }

    //
    // STEP 2 - Build sparse grid from base nodes' unique X/Y coordinates
    // This is how TypeScript does it too
    //
    let mut unique_xs: Vec<f32> = base_nodes.iter().map(|(x, _)| *x).collect();
    let mut unique_ys: Vec<f32> = base_nodes.iter().map(|(_, y)| *y).collect();

    // Sort and deduplicate
    unique_xs.sort_by(|a, b| a.partial_cmp(b).unwrap());
    unique_xs.dedup();
    unique_ys.sort_by(|a, b| a.partial_cmp(b).unwrap());
    unique_ys.dedup();

    //
    // STEP 3 - Create grid nodes, filtering out those inside polygons
    //
    let mut valid_nodes: Vec<(f32, f32)> = Vec::new();
    let mut node_to_idx: HashMap<(u32, u32), usize> = HashMap::new();

    for &x in &unique_xs {
        for &y in &unique_ys {
            let key = (x.to_bits(), y.to_bits());
            let is_start_or_end = (x == start_x && y == start_y) || (x == end_x && y == end_y);

            // Skip nodes inside polygons (unless start/end)
            if !is_start_or_end
                && is_point_in_any_polygon(x, y, areas_flat, area_offsets, num_areas)
            {
                continue;
            }

            node_to_idx.insert(key, valid_nodes.len());
            valid_nodes.push((x, y));
        }
    }

    let node_count = valid_nodes.len();
    if node_count == 0 {
        return vec![];
    }

    // Find start and end indices
    let start_key = (start_x.to_bits(), start_y.to_bits());
    let end_key = (end_x.to_bits(), end_y.to_bits());

    let start_idx = match node_to_idx.get(&start_key) {
        Some(&idx) => idx,
        None => return vec![], // Start not reachable
    };
    let end_idx = match node_to_idx.get(&end_key) {
        Some(&idx) => idx,
        None => return vec![], // End not reachable
    };

    //
    // STEP 4 - Build adjacency list by connecting nodes on same row/column
    //

    // Group nodes by X coordinate
    let mut nodes_by_x: HashMap<u32, Vec<usize>> = HashMap::new();
    for (idx, &(x, _)) in valid_nodes.iter().enumerate() {
        nodes_by_x.entry(x.to_bits()).or_default().push(idx);
    }

    // Group nodes by Y coordinate
    let mut nodes_by_y: HashMap<u32, Vec<usize>> = HashMap::new();
    for (idx, &(_, y)) in valid_nodes.iter().enumerate() {
        nodes_by_y.entry(y.to_bits()).or_default().push(idx);
    }

    let mut adj: Vec<Vec<(usize, f32)>> = vec![Vec::new(); node_count];

    // Connect adjacent nodes on same X (vertical edges)
    for (_, mut indices) in nodes_by_x {
        indices.sort_by(|&a, &b| valid_nodes[a].1.partial_cmp(&valid_nodes[b].1).unwrap());
        for i in 0..indices.len().saturating_sub(1) {
            let idx_a = indices[i];
            let idx_b = indices[i + 1];
            let (x, y1) = valid_nodes[idx_a];
            let (_, y2) = valid_nodes[idx_b];

            if !blocks_any_polygon_indexed(x, y1, x, y2, areas_flat, area_offsets, &spatial_index) {
                let dist = (y2 - y1).abs();
                adj[idx_a].push((idx_b, dist));
                adj[idx_b].push((idx_a, dist));
            }
        }
    }

    // Connect adjacent nodes on same Y (horizontal edges)
    for (_, mut indices) in nodes_by_y {
        indices.sort_by(|&a, &b| valid_nodes[a].0.partial_cmp(&valid_nodes[b].0).unwrap());
        for i in 0..indices.len().saturating_sub(1) {
            let idx_a = indices[i];
            let idx_b = indices[i + 1];
            let (x1, y) = valid_nodes[idx_a];
            let (x2, _) = valid_nodes[idx_b];

            if !blocks_any_polygon_indexed(x1, y, x2, y, areas_flat, area_offsets, &spatial_index) {
                let dist = (x2 - x1).abs();
                adj[idx_a].push((idx_b, dist));
                adj[idx_b].push((idx_a, dist));
            }
        }
    }

    //
    // STEP 5 - A* with Manhattan distance heuristic
    //
    let mut g_score = vec![f32::INFINITY; node_count];
    let mut prev: Vec<i32> = vec![-1; node_count];
    let mut in_closed: Vec<bool> = vec![false; node_count];

    g_score[start_idx] = 0.0;

    let heuristic = |idx: usize| -> f32 {
        let (x, y) = valid_nodes[idx];
        (x - end_x).abs() + (y - end_y).abs()
    };

    let mut heap = BinaryHeap::with_capacity(node_count);
    heap.push(HeapNode {
        index: start_idx,
        priority: heuristic(start_idx),
    });

    while let Some(u) = heap.pop() {
        if u.index == end_idx {
            break; // Found the goal - A* can terminate early
        }

        if in_closed[u.index] {
            continue;
        }
        in_closed[u.index] = true;

        for &(v, edge_dist) in &adj[u.index] {
            if in_closed[v] {
                continue;
            }

            let tentative_g = g_score[u.index] + edge_dist;

            if tentative_g < g_score[v] {
                g_score[v] = tentative_g;
                prev[v] = u.index as i32;

                let f_score = tentative_g + heuristic(v);
                heap.push(HeapNode {
                    index: v,
                    priority: f_score,
                });
            }
        }
    }

    //
    // STEP 6 - Reconstruct path
    //
    if prev[end_idx] == -1 && start_idx != end_idx {
        return vec![]; // No path found
    }

    let mut path = Vec::new();
    let mut current = end_idx as i32;
    while current != -1 {
        path.push(current as usize);
        current = prev[current as usize];
    }
    path.reverse();

    //
    // STEP 7 - Aggressive path simplification
    // Replace zig-zag patterns with simple L-shapes where possible
    // For each pair of points, check if we can connect them with a single corner (L-shape)
    //
    let mut simplified_path: Vec<(f32, f32)> = Vec::new();
    if !path.is_empty() {
        simplified_path.push(valid_nodes[path[0]]);

        let mut i = 0;
        while i < path.len() - 1 {
            let (from_x, from_y) = simplified_path[simplified_path.len() - 1];

            // Try to find the furthest point we can reach with an L-shape (single corner)
            let mut best_target = i + 1;

            for j in (i + 2)..path.len() {
                let (to_x, to_y) = valid_nodes[path[j]];

                // Skip if same point
                if (from_x - to_x).abs() < f32::EPSILON && (from_y - to_y).abs() < f32::EPSILON {
                    continue;
                }

                // Try L-shape: horizontal first, then vertical
                let corner1_x = to_x;
                let corner1_y = from_y;
                let h_then_v_ok = !blocks_any_polygon_indexed(
                    from_x,
                    from_y,
                    corner1_x,
                    corner1_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !blocks_any_polygon_indexed(
                    corner1_x,
                    corner1_y,
                    to_x,
                    to_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !is_point_in_any_polygon(
                    corner1_x,
                    corner1_y,
                    areas_flat,
                    area_offsets,
                    num_areas,
                );

                // Try L-shape: vertical first, then horizontal
                let corner2_x = from_x;
                let corner2_y = to_y;
                let v_then_h_ok = !blocks_any_polygon_indexed(
                    from_x,
                    from_y,
                    corner2_x,
                    corner2_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !blocks_any_polygon_indexed(
                    corner2_x,
                    corner2_y,
                    to_x,
                    to_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !is_point_in_any_polygon(
                    corner2_x,
                    corner2_y,
                    areas_flat,
                    area_offsets,
                    num_areas,
                );

                // Also check direct line (same axis)
                let same_x = (from_x - to_x).abs() < f32::EPSILON;
                let same_y = (from_y - to_y).abs() < f32::EPSILON;
                let direct_ok = (same_x || same_y)
                    && !blocks_any_polygon_indexed(
                        from_x,
                        from_y,
                        to_x,
                        to_y,
                        areas_flat,
                        area_offsets,
                        &spatial_index,
                    );

                if h_then_v_ok || v_then_h_ok || direct_ok {
                    best_target = j;
                }
            }

            // Add the path to best_target
            let (to_x, to_y) = valid_nodes[path[best_target]];
            let (from_x, from_y) = simplified_path[simplified_path.len() - 1];

            // Determine which L-shape to use (or direct)
            let same_x = (from_x - to_x).abs() < f32::EPSILON;
            let same_y = (from_y - to_y).abs() < f32::EPSILON;

            if same_x || same_y {
                // Direct connection
                simplified_path.push((to_x, to_y));
            } else {
                // Need an L-shape - try horizontal first, then vertical
                let corner1_x = to_x;
                let corner1_y = from_y;
                let h_then_v_ok = !blocks_any_polygon_indexed(
                    from_x,
                    from_y,
                    corner1_x,
                    corner1_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !blocks_any_polygon_indexed(
                    corner1_x,
                    corner1_y,
                    to_x,
                    to_y,
                    areas_flat,
                    area_offsets,
                    &spatial_index,
                ) && !is_point_in_any_polygon(
                    corner1_x,
                    corner1_y,
                    areas_flat,
                    area_offsets,
                    num_areas,
                );

                if h_then_v_ok {
                    simplified_path.push((corner1_x, corner1_y));
                    simplified_path.push((to_x, to_y));
                } else {
                    // Use vertical first, then horizontal
                    let corner2_x = from_x;
                    let corner2_y = to_y;
                    simplified_path.push((corner2_x, corner2_y));
                    simplified_path.push((to_x, to_y));
                }
            }

            i = best_target;
        }
    }

    //
    // STEP 8 - Build output (clean collinear points)
    //
    let path_len = simplified_path.len();
    let mut result = Vec::with_capacity(path_len * 2);

    for i in 0..path_len {
        // Skip collinear middle points
        if i > 0 && i < path_len - 1 {
            let (px, py) = simplified_path[i - 1];
            let (qx, qy) = simplified_path[i];
            let (rx, ry) = simplified_path[i + 1];

            let is_collinear_x = (px - qx).abs() < f32::EPSILON && (qx - rx).abs() < f32::EPSILON;
            let is_collinear_y = (py - qy).abs() < f32::EPSILON && (qy - ry).abs() < f32::EPSILON;

            if is_collinear_x || is_collinear_y {
                continue;
            }
        }

        let (x, y) = simplified_path[i];
        result.push(x);
        result.push(y);
    }

    result
}

/// Check if a point is inside any polygon
fn is_point_in_any_polygon(
    px: f32,
    py: f32,
    areas_flat: &[f32],
    area_offsets: &[i32],
    num_areas: i32,
) -> bool {
    for area_idx in 0..(num_areas as usize) {
        let area_start = area_offsets[area_idx] as usize;
        let area_end = area_offsets[area_idx + 1] as usize;
        let n = area_end - area_start;

        if n >= 3 && is_point_in_polygon_flat(px, py, areas_flat, area_start, n) {
            return true;
        }
    }
    false
}

/// Checks if a line segment blocks any polygon, using spatial index for fast lookup
fn blocks_any_polygon_indexed(
    p1x: f32,
    p1y: f32,
    p2x: f32,
    p2y: f32,
    areas_flat: &[f32],
    area_offsets: &[i32],
    spatial_index: &SpatialIndex,
) -> bool {
    // calculate the "shrunk" segment to avoid false positives at endpoints
    let vx = p2x - p1x;
    let vy = p2y - p1y;
    let len = (vx * vx + vy * vy).sqrt();

    if len < f32::EPSILON {
        return false; // zero-length segment
    }

    let inv_len = 1.0 / len;
    let uvx = vx * inv_len;
    let uvy = vy * inv_len;

    // shrunk endpoints
    let p1sx = p1x + uvx * f32::EPSILON;
    let p1sy = p1y + uvy * f32::EPSILON;
    let p2sx = p2x - uvx * f32::EPSILON;
    let p2sy = p2y - uvy * f32::EPSILON;

    // Use spatial index to get candidate polygons
    let candidates = spatial_index.get_candidates(p1sx, p1sy, p2sx, p2sy);

    // Only check candidate polygons
    for area_idx in candidates {
        if polygon_intersects_segment(p1sx, p1sy, p2sx, p2sy, areas_flat, area_offsets, area_idx) {
            return true;
        }
    }

    false
}

/// Helper function for tests - creates spatial index on the fly
#[cfg(test)]
fn blocks_any_polygon(
    p1x: f32,
    p1y: f32,
    p2x: f32,
    p2y: f32,
    areas_flat: &[f32],
    area_offsets: &[i32],
    num_areas: i32,
) -> bool {
    let spatial_index = SpatialIndex::new(areas_flat, area_offsets, num_areas);
    blocks_any_polygon_indexed(p1x, p1y, p2x, p2y, areas_flat, area_offsets, &spatial_index)
}

fn polygon_intersects_segment(
    p1x: f32,
    p1y: f32,
    p2x: f32,
    p2y: f32,
    areas_flat: &[f32],
    area_offsets: &[i32],
    area_idx: usize,
) -> bool {
    let area_start = area_offsets[area_idx] as usize;
    let area_end = area_offsets[area_idx + 1] as usize;
    let n = area_end - area_start;

    if n < 3 {
        return false; // not a valid polygon
    }

    // check if midpoint is inside polygon
    let mid_x = (p1x + p2x) * 0.5;
    let mid_y = (p1y + p2y) * 0.5;
    if is_point_in_polygon_flat(mid_x, mid_y, areas_flat, area_start, n) {
        return true;
    }

    // check if segment crosses any polygon edge
    for i in 0..n {
        let v1_idx = area_start + i;
        let v2_idx = area_start + ((i + 1) % n);

        let e1x = areas_flat[v1_idx * 2];
        let e1y = areas_flat[v1_idx * 2 + 1];
        let e2x = areas_flat[v2_idx * 2];
        let e2y = areas_flat[v2_idx * 2 + 1];

        if do_segments_intersect(p1x, p1y, p2x, p2y, e1x, e1y, e2x, e2y) {
            return true;
        }
    }

    false
}

/// ray-casting algorithm to check if point is inside polygon
fn is_point_in_polygon_flat(
    px: f32,
    py: f32,
    areas_flat: &[f32],
    area_start: usize,
    n: usize,
) -> bool {
    let mut is_inside = false;

    let mut i = 0;
    let mut j = n - 1;
    while i < n {
        let vix = areas_flat[(area_start + i) * 2];
        let viy = areas_flat[(area_start + i) * 2 + 1];
        let vjx = areas_flat[(area_start + j) * 2];
        let vjy = areas_flat[(area_start + j) * 2 + 1];

        let intersect = ((viy > py) != (vjy > py))
            && (px < (vjx - vix) * (py - viy) / (vjy - viy + f32::EPSILON) + vix);
        if intersect {
            is_inside = !is_inside;
        }

        j = i;
        i += 1;
    }

    is_inside
}

fn do_segments_intersect(
    p1x: f32,
    p1y: f32,
    q1x: f32,
    q1y: f32,
    p2x: f32,
    p2y: f32,
    q2x: f32,
    q2y: f32,
) -> bool {
    let o1 = get_orientation(p1x, p1y, q1x, q1y, p2x, p2y);
    let o2 = get_orientation(p1x, p1y, q1x, q1y, q2x, q2y);
    let o3 = get_orientation(p2x, p2y, q2x, q2y, p1x, p1y);
    let o4 = get_orientation(p2x, p2y, q2x, q2y, q1x, q1y);

    // general case
    if o1 != o2 && o3 != o4 {
        return true;
    }

    // special cases (collinear)
    if o1 == 0 && on_segment(p1x, p1y, p2x, p2y, q1x, q1y) {
        return true;
    }
    if o2 == 0 && on_segment(p1x, p1y, q2x, q2y, q1x, q1y) {
        return true;
    }
    if o3 == 0 && on_segment(p2x, p2y, p1x, p1y, q2x, q2y) {
        return true;
    }
    if o4 == 0 && on_segment(p2x, p2y, q1x, q1y, q2x, q2y) {
        return true;
    }

    false
}

// finds orientation of ordered triplet (p, q, r)
// return 0 --> collinear, 1 --> clockwise, 2 --> counterclockwise
fn get_orientation(px: f32, py: f32, qx: f32, qy: f32, rx: f32, ry: f32) -> i32 {
    let val = (qy - py) * (rx - qx) - (qx - px) * (ry - qy);
    if val.abs() < f32::EPSILON {
        return 0; // collinear
    }
    if val > 0.0 {
        return 1; // clockwise
    }
    2 // counterclockwise
}

// checks if point q lies on line segment 'pr'
fn on_segment(px: f32, py: f32, qx: f32, qy: f32, rx: f32, ry: f32) -> bool {
    qx <= (px.max(rx) + f32::EPSILON)
        && qx >= (px.min(rx) - f32::EPSILON)
        && qy <= (py.max(ry) + f32::EPSILON)
        && qy >= (py.min(ry) - f32::EPSILON)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{Duration, Instant};

    #[test]
    fn test_find_orthogonal_path_simple() {
        // Simple test: straight line from (0,0) to (100,100) with no obstacles
        let result = find_orthogonal_path(
            0.0,
            0.0, // start
            100.0,
            100.0,  // end
            vec![], // no avoidance areas
            vec![], // no area lengths
        );

        println!("Result: {:?}", result);
        assert!(!result.is_empty(), "Path should not be empty");
    }

    #[test]
    fn test_find_orthogonal_path_with_obstacle() {
        // Test with a simple square obstacle in the middle
        // Obstacle: square from (40,40) to (60,60)
        let avoidance_areas_flat = vec![
            40.0, 40.0, // top-left
            60.0, 40.0, // top-right
            60.0, 60.0, // bottom-right
            40.0, 60.0, // bottom-left
        ];
        let avoidance_areas_lengths = vec![4];

        let result = find_orthogonal_path(
            0.0,
            50.0, // start (left of obstacle)
            100.0,
            50.0, // end (right of obstacle)
            avoidance_areas_flat,
            avoidance_areas_lengths,
        );

        println!("Result with obstacle: {:?}", result);
        assert!(!result.is_empty(), "Path should not be empty");
    }

    /// Performance test with realistic scenario:
    /// - 5 avoidance areas with 3-6 vertices each
    /// - Path must navigate around obstacles
    /// - Validates path correctness (no polygon intersections)
    #[test]
    fn test_performance_complex_scenario() {
        // 5 polygons spread across a 1000x1000 area
        // Polygon 1: Triangle (3 vertices) at top-left
        // Polygon 2: Square (4 vertices) at center-left
        // Polygon 3: Pentagon (5 vertices) at center
        // Polygon 4: Hexagon (6 vertices) at center-right
        // Polygon 5: Square (4 vertices) at bottom-right

        let avoidance_areas_flat = vec![
            // Polygon 1: Triangle at (100, 100)
            80.0, 120.0, 120.0, 120.0, 100.0, 80.0, // Polygon 2: Square at (150, 400)
            120.0, 370.0, 180.0, 370.0, 180.0, 430.0, 120.0, 430.0,
            // Polygon 3: Pentagon at (500, 500)
            500.0, 450.0, 550.0, 480.0, 530.0, 540.0, 470.0, 540.0, 450.0, 480.0,
            // Polygon 4: Hexagon at (750, 400)
            750.0, 360.0, 790.0, 380.0, 790.0, 420.0, 750.0, 440.0, 710.0, 420.0, 710.0, 380.0,
            // Polygon 5: Square at (850, 800)
            820.0, 770.0, 880.0, 770.0, 880.0, 830.0, 820.0, 830.0,
        ];
        let avoidance_areas_lengths = vec![3, 4, 5, 6, 4]; // 22 vertices total

        let start_x = 50.0;
        let start_y = 500.0;
        let end_x = 950.0;
        let end_y = 500.0;

        const ITERATIONS: usize = 10;
        let mut durations: Vec<Duration> = Vec::with_capacity(ITERATIONS);

        // Warmup run
        let _ = find_orthogonal_path(
            start_x,
            start_y,
            end_x,
            end_y,
            avoidance_areas_flat.clone(),
            avoidance_areas_lengths.clone(),
        );

        // Timed runs
        for _ in 0..ITERATIONS {
            let start = Instant::now();
            let _ = find_orthogonal_path(
                start_x,
                start_y,
                end_x,
                end_y,
                avoidance_areas_flat.clone(),
                avoidance_areas_lengths.clone(),
            );
            durations.push(start.elapsed());
        }

        // Calculate median
        durations.sort();
        let median = durations[ITERATIONS / 2];

        // Get final result for validation
        let result = find_orthogonal_path(
            start_x,
            start_y,
            end_x,
            end_y,
            avoidance_areas_flat.clone(),
            avoidance_areas_lengths.clone(),
        );

        println!("\n========== PERFORMANCE TEST RESULTS ==========");
        println!("Iterations: {}", ITERATIONS);
        println!("Median time: {:?}", median);
        println!("Min time: {:?}", durations.first().unwrap());
        println!("Max time: {:?}", durations.last().unwrap());
        println!("Path length: {} points", result.len() / 2);
        println!("Path: {:?}", result);
        println!("==============================================\n");

        // Validate path is not empty
        assert!(!result.is_empty(), "Path should not be empty");

        // Validate path starts at start point
        assert_eq!(result[0], start_x, "Path should start at start_x");
        assert_eq!(result[1], start_y, "Path should start at start_y");

        // Validate path ends at end point
        let last_idx = result.len() - 2;
        assert_eq!(result[last_idx], end_x, "Path should end at end_x");
        assert_eq!(result[last_idx + 1], end_y, "Path should end at end_y");

        // Validate path segments are orthogonal (horizontal or vertical)
        for i in 0..(result.len() / 2 - 1) {
            let x1 = result[i * 2];
            let y1 = result[i * 2 + 1];
            let x2 = result[(i + 1) * 2];
            let y2 = result[(i + 1) * 2 + 1];

            let is_horizontal = (y1 - y2).abs() < f32::EPSILON;
            let is_vertical = (x1 - x2).abs() < f32::EPSILON;

            assert!(
                is_horizontal || is_vertical,
                "Path segment {} from ({}, {}) to ({}, {}) is not orthogonal",
                i,
                x1,
                y1,
                x2,
                y2
            );
        }

        // Validate no path segment intersects any polygon
        // Build area_offsets for validation
        let mut area_offsets = Vec::new();
        let mut offset = 0i32;
        area_offsets.push(offset);
        for &len in &avoidance_areas_lengths {
            offset += len;
            area_offsets.push(offset);
        }

        for i in 0..(result.len() / 2 - 1) {
            let x1 = result[i * 2];
            let y1 = result[i * 2 + 1];
            let x2 = result[(i + 1) * 2];
            let y2 = result[(i + 1) * 2 + 1];

            let blocks = blocks_any_polygon(
                x1,
                y1,
                x2,
                y2,
                &avoidance_areas_flat,
                &area_offsets,
                avoidance_areas_lengths.len() as i32,
            );

            assert!(
                !blocks,
                "Path segment {} from ({}, {}) to ({}, {}) intersects a polygon!",
                i, x1, y1, x2, y2
            );
        }

        println!("✓ All path correctness validations passed!");
    }

    /// Stress test with many obstacles to simulate real-world performance
    /// This creates a dense grid pattern that forces complex routing
    #[test]
    fn test_performance_stress() {
        // Create a dense grid of obstacles
        // 30x30 = 900 obstacles with 4 vertices each = 3600 vertices
        // This creates 3600 * 4 = 14400 margin nodes
        // Grid will be much larger, stressing the algorithm

        let mut avoidance_areas_flat = Vec::new();
        let mut avoidance_areas_lengths = Vec::new();

        let grid_size = 30;
        let spacing = 50.0;
        let obstacle_size = 20.0;

        for row in 0..grid_size {
            for col in 0..grid_size {
                // Skip some obstacles to create pathways
                if (row + col) % 3 == 0 {
                    continue; // Creates diagonal pathways
                }

                let cx = 100.0 + col as f32 * spacing;
                let cy = 100.0 + row as f32 * spacing;
                let half = obstacle_size / 2.0;

                // Square obstacle
                avoidance_areas_flat.push(cx - half);
                avoidance_areas_flat.push(cy - half);
                avoidance_areas_flat.push(cx + half);
                avoidance_areas_flat.push(cy - half);
                avoidance_areas_flat.push(cx + half);
                avoidance_areas_flat.push(cy + half);
                avoidance_areas_flat.push(cx - half);
                avoidance_areas_flat.push(cy + half);
                avoidance_areas_lengths.push(4);
            }
        }

        let start_x = 50.0;
        let start_y = 800.0; // Left side, middle height
        let end_x = 1600.0;
        let end_y = 800.0; // Right side, same height

        println!("\n========== STRESS TEST SETUP ==========");
        println!(
            "Obstacles: {} ({} vertices total)",
            avoidance_areas_lengths.len(),
            avoidance_areas_lengths.iter().sum::<i32>()
        );

        const ITERATIONS: usize = 10;
        let mut durations: Vec<Duration> = Vec::with_capacity(ITERATIONS);

        // Warmup run
        let _ = find_orthogonal_path(
            start_x,
            start_y,
            end_x,
            end_y,
            avoidance_areas_flat.clone(),
            avoidance_areas_lengths.clone(),
        );

        // Timed runs
        for _ in 0..ITERATIONS {
            let start = Instant::now();
            let _ = find_orthogonal_path(
                start_x,
                start_y,
                end_x,
                end_y,
                avoidance_areas_flat.clone(),
                avoidance_areas_lengths.clone(),
            );
            durations.push(start.elapsed());
        }

        // Calculate median
        durations.sort();
        let median = durations[ITERATIONS / 2];

        // Get final result for validation
        let result = find_orthogonal_path(
            start_x,
            start_y,
            end_x,
            end_y,
            avoidance_areas_flat.clone(),
            avoidance_areas_lengths.clone(),
        );

        println!("\n========== STRESS TEST RESULTS ==========");
        println!("Iterations: {}", ITERATIONS);
        println!("Median time: {:?}", median);
        println!("Min time: {:?}", durations.first().unwrap());
        println!("Max time: {:?}", durations.last().unwrap());
        println!("Path length: {} points", result.len() / 2);
        println!("==========================================\n");

        // Validate path is not empty
        assert!(!result.is_empty(), "Path should not be empty");

        // Validate path starts and ends correctly
        assert_eq!(result[0], start_x, "Path should start at start_x");
        assert_eq!(result[1], start_y, "Path should start at start_y");
        let last_idx = result.len() - 2;
        assert_eq!(result[last_idx], end_x, "Path should end at end_x");
        assert_eq!(result[last_idx + 1], end_y, "Path should end at end_y");

        // Validate path segments are orthogonal
        for i in 0..(result.len() / 2 - 1) {
            let x1 = result[i * 2];
            let y1 = result[i * 2 + 1];
            let x2 = result[(i + 1) * 2];
            let y2 = result[(i + 1) * 2 + 1];

            let is_horizontal = (y1 - y2).abs() < f32::EPSILON;
            let is_vertical = (x1 - x2).abs() < f32::EPSILON;

            assert!(
                is_horizontal || is_vertical,
                "Path segment {} from ({}, {}) to ({}, {}) is not orthogonal",
                i,
                x1,
                y1,
                x2,
                y2
            );
        }

        // Validate no path segment intersects any polygon
        let mut area_offsets = Vec::new();
        let mut offset = 0i32;
        area_offsets.push(offset);
        for &len in &avoidance_areas_lengths {
            offset += len;
            area_offsets.push(offset);
        }

        for i in 0..(result.len() / 2 - 1) {
            let x1 = result[i * 2];
            let y1 = result[i * 2 + 1];
            let x2 = result[(i + 1) * 2];
            let y2 = result[(i + 1) * 2 + 1];

            let blocks = blocks_any_polygon(
                x1,
                y1,
                x2,
                y2,
                &avoidance_areas_flat,
                &area_offsets,
                avoidance_areas_lengths.len() as i32,
            );

            assert!(
                !blocks,
                "Path segment {} from ({}, {}) to ({}, {}) intersects a polygon!",
                i, x1, y1, x2, y2
            );
        }

        println!("✓ All stress test validations passed!");
    }
}
