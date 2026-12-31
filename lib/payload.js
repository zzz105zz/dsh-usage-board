import { breakDown, dayList, dayOf, localStamp, totalOf, zero, emptyCount } from './usage.js';
export { CACHE_VERSION } from './core.js';

/** Wire payload: aggregate summary; the heavy series and details are fetched in a second RPC. */
export function summaryPayload(board, c, { details = false, ...options } = {}) {
  const tz = c.timezone, a = board.snapshot(c);
  const from = c.from, to = c.to;
  const view = details || options.day !== undefined || options.id !== undefined || options.provider !== undefined || options.model !== undefined || options.limit !== undefined || options.moreDetails;
  const aggregate = board.aggregateSummary(tz, c);
  const data = { ...aggregate, ...a, ready: true, timezone: tz, today: c.today, complete: board.active?.done || !!board.cacheOnly };
  if (view) {
    Object.assign(data, board.queryDetails({ from, to, ...options }, c));
  }
  return data;
}
export const payloadShape = { zero, emptyCount, dayList, dayOf, localStamp, totalOf, breakDown };
