"""Signed-in regression: opening bucket list items must not complete them.
Run after lovable auth-session --json --self with python3 tests/bucket-item-opening.py.
"""
import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto("http://localhost:8080/bucketlist")
        await page.wait_for_timeout(1500)
        if "/welcome" in page.url:
            await page.get_by_role("button", name="Skip", exact=True).click()
            await page.goto("http://localhost:8080/bucketlist")
        active = page.get_by_role("list", name="Bucket list items", exact=True)
        opener = active.get_by_role("button", name="Open ", exact=False).first
        await opener.wait_for()
        name = await opener.get_attribute("aria-label")
        assert name, "Need an active bucket list item to exercise the rule"
        count = await active.locator("li").count()
        await opener.click()
        dialog = page.get_by_role("dialog")
        # Saved completion must still be false; only the explicit action may change it.
        assert await dialog.get_by_role("button", name="Tick off", exact=True).count() == 1
        assert await dialog.get_by_role("button", name="Untick", exact=True).count() == 0
        await dialog.get_by_role("button", name="Close", exact=True).click()
        await page.reload()
        await active.get_by_role("button", name=name, exact=True).wait_for()
        assert await active.locator("li").count() == count
        await page.get_by_role("button", name="Search bucket list", exact=True).click()
        await page.get_by_role("dialog").get_by_role("button", name=name, exact=True).click()
        assert await page.get_by_role("dialog").get_by_role("button", name="Tick off", exact=True).count() == 1
        await page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        await page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        await page.reload()
        await active.get_by_role("button", name=name, exact=True).wait_for()
        assert await active.locator("li").count() == count
        print("PASS: opening from list and search preserves saved incomplete state")
        await browser.close()

asyncio.run(main())
