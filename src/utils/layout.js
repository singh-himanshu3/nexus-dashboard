import { DEFAULT_COLS, GRID_COLS } from "../constants/grid";

/** Apply `fn` to the layout array of every breakpoint, keeping the same shape. */
export function mapLayouts(layouts, fn) {
  const updated = {};
  for (const [breakpoint, layout] of Object.entries(layouts)) {
    updated[breakpoint] = fn(layout, breakpoint);
  }
  return updated;
}

export function colsForBreakpoint(breakpoint) {
  return GRID_COLS[breakpoint] || DEFAULT_COLS;
}

/**
 * Find the column with the least content so a new widget can be appended
 * without leaving gaps.
 *
 * @returns {{ col: number, height: number }} column index and its bottom edge.
 */
export function findShortestColumn(layout, cols) {
  const colHeights = new Array(cols).fill(0);
  layout.forEach((item) => {
    if (item.x < cols) {
      colHeights[item.x] = Math.max(colHeights[item.x], item.y + item.h);
    }
  });

  let col = 0;
  for (let i = 1; i < cols; i++) {
    if (colHeights[i] < colHeights[col]) col = i;
  }

  return { col, height: colHeights[col] };
}
