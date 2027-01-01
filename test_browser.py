from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).parent
edge=Path(os.environ["ProgramFiles(x86)"])/"Microsoft/Edge/Application/msedge.exe"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=str(edge),headless=True,args=["--disable-background-networking"])
    page=browser.new_page(viewport={"width":1280,"height":900},accept_downloads=True)
    errors=[]; remote=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("request",lambda req: remote.append(req.url) if req.url.startswith(("http://","https://")) else None)
    page.goto((root/"index.html").as_uri())
    assert page.locator("#audit").is_disabled()
    page.locator("#demo").click()
    assert page.locator("#aRate").inner_text()=="66.7%"
    assert page.locator("#bRate").inner_text()=="100.0%"
    assert page.locator("#flagged").inner_text()=="2"
    assert page.locator("#rows tr").count()==2
    page.screenshot(path=str(root/"demo.png"),full_page=True)
    with page.expect_download() as dl:
        page.locator("#export").click()
    data=Path(dl.value.path()).read_text()
    assert "coverage_percent" in data and "Good morning" not in data
    page.locator("#offset").fill("100")
    assert page.locator("#results").is_hidden()
    page.locator("#audit").click()
    assert page.locator("#results").is_visible()
    page.locator("#reset").click()
    assert page.locator("#audit").is_disabled() and page.locator("#results").is_hidden()
    a=b"1\n00:00:00,000 --> 00:00:02,000\n<img src=x onerror=alert(1)>"
    b=b"1\n00:00:00,000 --> 00:00:01,000\nTest"
    page.locator("#fileA").set_input_files({"name":"a.srt","mimeType":"text/plain","buffer":a})
    page.locator("#fileB").set_input_files({"name":"b.srt","mimeType":"text/plain","buffer":b})
    page.wait_for_function("!document.querySelector('#audit').disabled")
    page.locator("#offset").fill("0")
    page.locator("#audit").click()
    page.locator("#filter").select_option("all")
    assert "<img src=x onerror=alert(1)>" in page.locator("#rows").inner_text()
    assert page.locator("#rows img").count()==0
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    assert not remote, remote
    browser.close()
print("PASS browser demo, CSV, offset, clear, two file inputs, injection safety, mobile layout, no remote requests")

