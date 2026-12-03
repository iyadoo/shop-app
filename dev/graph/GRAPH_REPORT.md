# Graph Report - src  (2026-12-03)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 430 nodes · 829 edges · 44 communities (27 shown, 17 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- js-04-core.js
- e
- js-04-items.js
- js-04-buy.js
- toast
- gate
- js-04-start.js
- js-04-sync.js
- js-06-stocktake.js
- renderBase
- js-12-settings-nav.js
- js-04-pos.js
- js-07-labels.js
- js-11-invoices.js
- js-09-firebase.js
- wxLoad
- UI
- js-04-save.js
- js-04-box.js
- cur
- js-13-theme.js
- js-03-xlsx.js
- js-02-i18n.js
- js-16-whatsapp.js
- jCands
- kpiSet
- updApi
- pad
- js-15-stocktake-voice.js
- staffOn
- nextG
- libLoad
- printInv
- scDecode

## God Nodes (most connected - your core abstractions)
1. `e()` - 28 edges
2. `toast()` - 16 edges
3. `accBody()` - 15 edges
4. `M()` - 15 edges
5. `UI()` - 15 edges
6. `render()` - 13 edges
7. `buy()` - 12 edges
8. `renderBase()` - 11 edges
9. `gate()` - 10 edges
10. `kpiBody()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `acc()` --calls--> `accBody()`  [EXTRACTED]
  js-04-core.js → js-04-core.js  _Bridges community 1 → community 9_
- `accBody()` --calls--> `dt()`  [EXTRACTED]
  js-04-core.js → js-04-core.js  _Bridges community 1 → community 16_
- `accBody()` --calls--> `staffOn()`  [EXTRACTED]
  js-04-core.js → js-04-core.js  _Bridges community 1 → community 32_
- `impDo()` --calls--> `e()`  [EXTRACTED]
  js-04-core.js → js-04-core.js  _Bridges community 1 → community 4_
- `paint()` --calls--> `e()`  [EXTRACTED]
  js-04-core.js → js-04-core.js  _Bridges community 1 → community 5_

## Import Cycles
- None detected.

## Communities (44 total, 17 thin omitted)

### Community 0 - "js-04-core.js"
Cohesion: 0.05
Nodes (25): A, ACC, C128, COLS, CURFB, D, HI, ICO (+17 more)

### Community 1 - "e"
Cohesion: 0.15
Nodes (27): accBody(), accCalc(), agg(), aRow(), aSg(), ask(), aTbl(), cl() (+19 more)

### Community 2 - "js-04-items.js"
Cohesion: 0.14
Nodes (25): autoTag(), catCodes(), cmpCode(), codeHint(), codeTaken(), gC(), gN(), gOpts() (+17 more)

### Community 3 - "js-04-buy.js"
Cohesion: 0.16
Nodes (24): buy(), fixCosts(), itMoves(), pdfPur(), pDups(), pGrid(), pIds(), pList() (+16 more)

### Community 4 - "toast"
Cohesion: 0.13
Nodes (23): curCodes(), curPick(), edOld(), goBack(), iD(), iDate(), impApply(), impDo() (+15 more)

### Community 5 - "gate"
Cohesion: 0.15
Nodes (22): cdel(), gate(), hx(), kpBuild(), paint(), paintTxt(), press(), submit() (+14 more)

### Community 6 - "js-04-start.js"
Cohesion: 0.17
Nodes (19): navSync(), arv(), arvList(), arvPaint(), eRes(), eTot(), invEdit(), invList() (+11 more)

### Community 7 - "js-04-sync.js"
Cohesion: 0.20
Nodes (18): cloudBackup(), doBackup(), sbCfg(), sbClient(), sbDb(), sbFlat(), sbFlush(), SBL (+10 more)

### Community 8 - "js-06-stocktake.js"
Cohesion: 0.16
Nodes (13): addText(), arNum(), beep(), calc(), countView(), hist(), histCard(), micStart() (+5 more)

### Community 9 - "renderBase"
Cohesion: 0.12
Nodes (16): acc(), accRange(), applyUI(), autoCost(), canBack(), curDec(), curShift(), FINE() (+8 more)

### Community 10 - "js-12-settings-nav.js"
Cohesion: 0.24
Nodes (12): bar(), btn(), groups(), newCat(), paintRows(), paintSave(), ribbon(), rowsHtml() (+4 more)

### Community 11 - "js-04-pos.js"
Cohesion: 0.20
Nodes (11): AI, coinSound(), holdsHtml(), lt(), negGate(), negShort(), pos(), posList() (+3 more)

### Community 12 - "js-07-labels.js"
Cohesion: 0.22
Nodes (9): body(), excel(), one(), panel(), printLabels(), pv(), rows(), sample() (+1 more)

### Community 13 - "js-11-invoices.js"
Cohesion: 0.25
Nodes (9): load(), openF(), payTxt(), remTxt(), rowsHtml(), splitHtml(), spPay(), upd() (+1 more)

### Community 14 - "js-09-firebase.js"
Cohesion: 0.31
Nodes (11): batches(), boot(), commit(), fbFlush(), fbSeed(), fChanges(), req(), sChanges() (+3 more)

### Community 15 - "wxLoad"
Cohesion: 0.22
Nodes (11): jf(), wxBox(), WXCLD(), WXCOL(), WXICO(), wxInner(), wxLoad(), wxLoc() (+3 more)

### Community 16 - "UI"
Cohesion: 0.31
Nodes (10): curBox(), curName(), dt(), home(), pageSet(), swDraw(), UI(), wgBox() (+2 more)

### Community 17 - "js-04-save.js"
Cohesion: 0.38
Nodes (7): auditPut(), fixInvMoney(), fixMoney(), fixPurMoney(), put(), putBase(), rnd3()

### Community 18 - "js-04-box.js"
Cohesion: 0.46
Nodes (7): box(), closeHtml(), closeSum(), peName(), printClosing(), saveClose(), shiftDet()

### Community 19 - "cur"
Cohesion: 0.39
Nodes (8): cur(), dAmt(), dl(), gross(), liteUpd(), nextNo(), retNo(), tot()

### Community 20 - "js-13-theme.js"
Cohesion: 0.48
Nodes (6): apply(), dash(), fmt(), hello(), loadF(), stats()

### Community 21 - "js-03-xlsx.js"
Cohesion: 0.47
Nodes (4): read(), sheetXml(), unzip(), write()

### Community 23 - "js-02-i18n.js"
Cohesion: 0.60
Nodes (3): run(), set(), walk()

### Community 24 - "js-16-whatsapp.js"
Cohesion: 0.80
Nodes (4): auto(), hide(), openWA(), show()

### Community 25 - "jCands"
Cohesion: 0.67
Nodes (4): jCands(), jNz(), jParse(), jScore()

### Community 26 - "kpiSet"
Cohesion: 0.50
Nodes (4): kpiRange(), kpiSet(), settings(), staffSet()

### Community 27 - "updApi"
Cohesion: 0.50
Nodes (4): updApi(), updApply(), updAuto(), updModal()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `buy()` connect `js-04-buy.js` to `js-04-start.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `js-04-core.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Why does `pos()` connect `js-04-pos.js` to `js-04-start.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `js-04-items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14245014245014245 - nodes in this community are weakly interconnected._
- **Why does `items()` connect `js-04-items.js` to `js-04-start.js`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `toast` be split into smaller, more focused modules?**
  _Cohesion score 0.13438735177865613 - nodes in this community are weakly interconnected._
- **Should `renderBase` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._