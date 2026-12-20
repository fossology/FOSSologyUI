// SPDX-License-Identifier: GPL-2.0-only
export function getTotalPages(header) {
  if (!header || !/^\d+$/.test(header)) return 1;
  const pages = Number(header);
  return Number.isSafeInteger(pages) && pages > 0 ? pages : 1;
}
