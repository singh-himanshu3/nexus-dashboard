export const GRID_BREAKPOINTS = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
export const GRID_COLS = { lg: 3, md: 3, sm: 2, xs: 1, xxs: 1 };

export function colsForBreakpoint(breakpoint) {
  return GRID_COLS[breakpoint] ?? GRID_COLS.lg;
}

// Height of each column, accounting for every column an item spans.
function columnHeights(layout, cols) {
  const heights = new Array(cols).fill(0);
  layout.forEach((item) => {
    const bottom = item.y + item.h;
    const from = Math.max(0, item.x);
    const to = Math.min(cols, item.x + (item.w || 1));
    for (let c = from; c < to; c++) {
      heights[c] = Math.max(heights[c], bottom);
    }
  });
  return heights;
}

// Bottom of the shortest run of `w` adjacent columns.
export function findPlacement(layout, cols, w = 1) {
  const heights = columnHeights(layout, cols);
  const span = Math.min(Math.max(1, w), cols);

  let best = { x: 0, y: Infinity };
  for (let x = 0; x + span <= cols; x++) {
    const y = Math.max(...heights.slice(x, x + span));
    if (y < best.y) best = { x, y };
  }
  return best;
}

// Stack instances into concrete integer positions. Avoids react-grid-layout's
// `y: Infinity` sentinel, which JSON.stringify turns into null when persisted.
export function buildLayout(instances, cols) {
  return instances.reduce((layout, inst) => {
    const w = Math.min(inst.defaultSize.w, cols);
    const { x, y } = findPlacement(layout, cols, w);
    return [...layout, { i: inst.instanceId, x, y, w, h: inst.defaultSize.h }];
  }, []);
}
