import { test, expect } from '@playwright/test';
import { createTestPage, getPageSections, deleteTestPage, getSectionLabel } from './test-data';

async function getFirstCardCenter(page: any) {
  const blockCards = page.locator('.grid.grid-cols-2 button');
  const cardCount = await blockCards.count();
  expect(cardCount).toBeGreaterThan(0);
  const cardBox = await blockCards.first().boundingBox();
  return {
    startX: cardBox!.x + cardBox!.width / 2,
    startY: cardBox!.y + cardBox!.height / 2,
  };
}

async function performDropBeforeFirst(page: any) {
  const { startX, startY } = await getFirstCardCenter(page);
  const canvas = page.locator('.min-h-full');

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.waitForTimeout(300);

  const canvasBox = await canvas.boundingBox();
  const dropX = canvasBox!.x + canvasBox!.width / 2;

  const allGaps = await canvas.locator('[id^="gap-after-"]').all();
  const targetGap = allGaps.length > 0 ? allGaps[0] : null;
  const targetBox = await targetGap?.boundingBox();

  let dropY: number;
  if (targetBox) {
    dropY = targetBox.y + targetBox.height / 2;
  } else {
    const firstSection = canvas.locator('.pagebuilder-section').first();
    const firstBox = await firstSection.boundingBox();
    dropY = firstBox!.y - 30;
  }

  await page.mouse.move(dropX, dropY, { steps: 10 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  await page.waitForTimeout(2000);
}

async function performDropBetween(page: any) {
  const { startX, startY } = await getFirstCardCenter(page);
  const canvas = page.locator('.min-h-full');

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.waitForTimeout(300);

  const canvasBox = await canvas.boundingBox();
  const dropX = canvasBox!.x + canvasBox!.width / 2;

  const allGaps = await canvas.locator('[id^="gap-after-"]').all();
  const targetGap = allGaps.length > 2 ? allGaps[2] : allGaps[1];
  const targetBox = await targetGap.boundingBox();

  let dropY: number;
  if (targetBox) {
    dropY = targetBox.y + targetBox.height / 2;
  } else {
    const sections = canvas.locator('.pagebuilder-section');
    const sec1 = await sections.nth(1).boundingBox();
    const sec2 = await sections.nth(2).boundingBox();
    dropY = sec1.y + sec1.height + (sec2.y - (sec1.y + sec1.height)) / 2;
  }

  await page.mouse.move(dropX, dropY, { steps: 10 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  await page.waitForTimeout(2000);
}

test('d1: drop BEFORE first', async ({ page }) => {
  const testPage = await createTestPage('D1 Check', [
    'header-01-centered-hero',
    'features-01-icon-grid',
    'footer-01-simple',
    'content-01-image-text-split',
  ]);
  await page.goto(`/pagebuilder/edit/${testPage.id}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2500);
  const before = await getPageSections(testPage.id);
  await page.locator('button:has-text("Insert Block")').click();
  await page.waitForTimeout(500);
  await performDropBeforeFirst(page);
  const after = await getPageSections(testPage.id);
  const beforeIds = new Set(before.map((s: any) => s.id));
  const newSection = after.find((s: any) => !beforeIds.has(s.id));
  expect(newSection).toBeTruthy();
  expect(newSection!.order).toBe(0);
  console.log('D1 PASS: new section at order 0');
  await deleteTestPage(testPage.id);
});

test('d2: drop BETWEEN middle', async ({ page }) => {
  const testPage = await createTestPage('D2 Check', [
    'header-01-centered-hero',
    'features-01-icon-grid',
    'footer-01-simple',
    'content-01-image-text-split',
  ]);
  await page.goto(`/pagebuilder/edit/${testPage.id}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2500);
  const before = await getPageSections(testPage.id);
  await page.locator('button:has-text("Insert Block")').click();
  await page.waitForTimeout(500);
  await performDropBetween(page);
  const after = await getPageSections(testPage.id);
  const beforeIds = new Set(before.map((s: any) => s.id));
  const newSection = after.find((s: any) => !beforeIds.has(s.id));
  expect(newSection).toBeTruthy();
  const newIdx = after.findIndex((s: any) => s.id === newSection!.id);
  expect(newIdx).toBeGreaterThan(0);
  expect(newIdx).toBeLessThan(after.length - 1);
  console.log('D2 PASS: new section at index', newIdx, 'order', newSection!.order);
  await deleteTestPage(testPage.id);
});
