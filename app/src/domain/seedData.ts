// Seed logic for system categories.
// Called by CategoryRepository.getAll() on first invocation.
// No React imports — pure domain logic.

import type { Category } from './types'

export const UNCATEGORIZED_ID = 'system-uncategorized'

export const UNCATEGORIZED_CATEGORY: Category = {
  id: UNCATEGORIZED_ID,
  name: 'Uncategorized',
  isSystem: true,
}

/**
 * Ensures the Uncategorized system category exists in the provided list.
 * Returns a new array with it prepended if absent; otherwise returns the list unchanged.
 *
 * Designed to be called by CategoryRepository.getAll() before returning data.
 * Does NOT write to storage — the caller is responsible for persisting.
 */
export function ensureSystemCategories(categories: Category[]): Category[] {
  const hasUncategorized = categories.some(c => c.id === UNCATEGORIZED_ID)
  if (hasUncategorized) {
    return categories
  }
  return [UNCATEGORIZED_CATEGORY, ...categories]
}
