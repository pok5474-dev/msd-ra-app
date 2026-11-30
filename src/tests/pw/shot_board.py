import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1800,"height":1000})
    await pg.goto("file:///home/claude/pw/board.html"); await pg.wait_for_timeout(500)
    await pg.screenshot(path="/home/claude/outputs/RULA_REBA_그림평가_시안.png",full_page=True); await b.close()
asyncio.run(main())
