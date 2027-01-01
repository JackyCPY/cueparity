# CueParity

**Catch timing gaps before delivering bilingual subtitles.** A small, offline, read-only subtitle quality checker for two UTF-8 SRT tracks.

![CueParity synthetic demo showing a partial cue and a missing cue](demo.png)

## Quick start

1. Download this repository as a ZIP, extract it, and open **index.html** in a modern browser (Edge, Chrome, Firefox or Safari).
2. Choose two local SRT files, e.g. English and Cantonese/Traditional Chinese.
3. Click **Audit**. Start with the built-in **Try demo** if you don't have files handy.
4. Review missing/partial cues, malformed blocks and overlaps. Adjust the optional Track B offset and threshold, then run the audit again.
5. Export a CSV of cue blocks, timings, coverage percentages and issue codes. Original files never change.

No installation, account, API key, model download, or server required. The application uses only local browser APIs; it doesn't send subtitle files, text, filenames or usage information anywhere. The HTML defines a restrictive Content Security Policy. The CSV does not include subtitle text or filenames, but **timings can still reveal information; review it before sharing**.

## What makes it useful?

Many subtitle tools focus on merging, editing or translating. CueParity is a separate quality-check step, which does not attempt to repair or interpret your translation:

- **Both directions:** find A cues without B coverage and B cues without A coverage.
- **Split/merge aware:** compares each cue against the union of the other's time intervals; overlapping cues do not inflate coverage.
- **Check mistakes:** flags invalid time ranges, malformed blocks, empty text, repeated cue numbers, out-of-order/overlapping cues and negative starts after shifting.
- **Transparent:** a cue is missing if it has zero overlapping duration; partial if below the chosen threshold; covered otherwise. Summary rates use the union duration of each track.
- **Local review:** filter by track and status; text is displayed literally, never executed as markup. A CSV exports results and diagnostic codes without subtitle content.

## Limits

- Timing coverage is not translation accuracy, word-level alignment or audio synchronisation. Two unrelated subtitle texts can overlap perfectly; a translation may intentionally use different timing.
- Invalid blocks are excluded from coverage calculations and explicitly listed. Treat a report with errors as incomplete.
- Input: UTF-8 SubRip (.srt), at most 5 MiB and 20,000 cue blocks per track, timestamps up to seven days. Browser memory/CPU limits still apply.
- No automated fixing or merging, no transcription and no deletion. Offset changes affect only the view, not the inputs.
- Browser tests were run on Windows/Edge; other modern browsers are expected to work but have not been tested in this release.

## 中文（繁體）

CueParity 係一個免費、離線、唯讀嘅雙語字幕檢查工具。將兩份 UTF-8 SRT 放入工具，便可以找出時間段缺漏、部分重疊、格式／時間錯誤，匯出不包含字幕文字及檔名嘅 CSV。兩份原始字幕完全唔會被修改。按「試用範例」可即時了解功能。

字幕時間有覆蓋唔代表翻譯內容正確；時間缺漏亦唔一定等於漏翻，仍需人手檢查。工具唔會自動翻譯或修正原檔。

## Development and tests

The application is a single HTML file. Node.js is only required for automated core tests.

    node test.cjs

Optional browser integration test (Windows with Microsoft Edge and Python Playwright installed):

    python test_browser.py

The screenshot and demo are generated from original, synthetic subtitle data. Tests exercise split cues, overlaps, offsets, malformed blocks, Unicode, large inputs, CSV privacy, file input and mobile layout.

## License

MIT. See [LICENSE](LICENSE). Contributions and reproducible bug reports are welcome. Please use synthetic subtitles in public issues and do not include confidential transcripts.


