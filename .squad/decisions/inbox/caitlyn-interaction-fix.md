# Decision: Card Preview Interaction Pattern

**Date:** 2025-07-24
**By:** Caitlyn (UI Dev)
**Status:** Implemented

## What

Changed card hover preview from instant-show to 300ms delayed show, and made the modal overlay click-transparent.

## Why

The instant preview modal was a full-screen overlay that intercepted all click events, making cards unplayable. The delay lets quick clicks register on cards before the preview appears, and `pointer-events: none` on the backdrop ensures clicks always pass through to cards even when the preview is visible.

## Impact

- **Viktor:** No engine changes needed. The `effectText` property on adapted cards is now the canonical display field for UI. Don't rename or remove it.
- **Jinx:** No card data changes needed.
- **Ekko:** No test changes needed — all 35 tests still pass.

## Details

- `showCardPreview()` now uses a 300ms `setTimeout` before displaying
- `startHidePreviewTimer()` cancels any pending show timeout
- CSS: `.card-preview-modal` has `pointer-events: none`; `.card-preview-content` has `pointer-events: auto`
- Preview text uses `card.effectText` (original human-readable string) not `card.effect` (parsed object)
