import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateDioramaState,
  FIVE_MINUTE_SHOT_WINDOWS,
  getShotWindowAtTime,
  ONE_MINUTE_SHOT_WINDOWS,
} from './timeline-math';

test('timeline windows cover 0-60s (14 shots) and 0-300s (36 shots) continuously', () => {
  assert.equal(ONE_MINUTE_SHOT_WINDOWS.length, 14);
  assert.equal(ONE_MINUTE_SHOT_WINDOWS[0].start, 0.0);
  assert.ok(ONE_MINUTE_SHOT_WINDOWS[13].end >= 60.0);

  for (let i = 1; i < ONE_MINUTE_SHOT_WINDOWS.length; i++) {
    assert.equal(ONE_MINUTE_SHOT_WINDOWS[i].start, ONE_MINUTE_SHOT_WINDOWS[i - 1].end);
  }

  assert.equal(FIVE_MINUTE_SHOT_WINDOWS.length, 36);
  assert.equal(FIVE_MINUTE_SHOT_WINDOWS[0].start, 0.0);
  assert.equal(FIVE_MINUTE_SHOT_WINDOWS[35].end, 300.0);
  for (let i = 1; i < FIVE_MINUTE_SHOT_WINDOWS.length; i++) {
    assert.equal(FIVE_MINUTE_SHOT_WINDOWS[i].start, FIVE_MINUTE_SHOT_WINDOWS[i - 1].end);
  }
});

test('SHOT_001 unfolds building after golden sunrise bloom', () => {
  const s0 = evaluateDioramaState(0.0);
  assert.equal(s0.camera.shotNumber, 1);
  assert.equal(s0.foldProgress, 0);
  assert.ok(s0.camera.horizonGlow > 0.9);

  const s2 = evaluateDioramaState(2.2);
  assert.equal(s2.camera.shotNumber, 1);
  assert.equal(s2.foldProgress, 1);
  assert.ok(s2.camera.pos.y > s0.camera.pos.y);
});

test('SHOT_003 drives police jeep from left road and parks at Thana front', () => {
  const start = evaluateDioramaState(9.3);
  const end = evaluateDioramaState(12.6);
  assert.equal(start.jeep.visible, true);
  assert.ok(start.jeep.x < -3);
  assert.ok(end.jeep.x > 1.5);
  assert.ok(end.jeep.wheelRot > start.jeep.wheelRot);
});

test('SHOT_009 triggers salute and SHOT_010 pops seesaw and Grade 9 tags', () => {
  const salute = evaluateDioramaState(26.5);
  assert.equal(salute.camera.shotNumber, 9);
  assert.equal(salute.inspector.pose, 'saluting');
  assert.ok(salute.inspector.saluteProgress > 0.9);

  const seesaw = evaluateDioramaState(32.5);
  assert.equal(seesaw.camera.shotNumber, 10);
  assert.equal(seesaw.seesaw.visible, true);
  assert.ok(seesaw.seesaw.tagsDrop > 0.9);
});

test('SHOT_013 advances 20-year dial and shows 0000000 counter, SHOT_014 opens cobalt stage', () => {
  const macro = evaluateDioramaState(54.0);
  assert.equal(macro.camera.shotNumber, 13);
  assert.equal(macro.epauletteMacro.visible, true);
  assert.ok(macro.epauletteMacro.dialYearsProgress > 0.95);
  assert.ok(macro.epauletteMacro.counter0000Pop > 0.9);

  const bumper = evaluateDioramaState(59.4);
  assert.equal(bumper.camera.shotNumber, 14);
  assert.equal(bumper.cobaltStage.visible, true);
  assert.ok(bumper.cobaltStage.wallHinge > 0.95);
  assert.ok(bumper.cobaltStage.blocksPop.every((p) => p > 0.9));

  const win = getShotWindowAtTime(59.4, ONE_MINUTE_SHOT_WINDOWS);
  assert.equal(win.window.shotId, 'SHOT_014');
});

test('Minute 2-3 transitions through Cobalt wall, Constable fan, 14-Constable counter, Probation box & History map', () => {
  const s65 = evaluateDioramaState(65.0);
  assert.equal(s65.camera.shotId, 'SHOT_015');
  assert.equal(s65.activeZones.cobalt, true);

  const s92 = evaluateDioramaState(92.0);
  assert.equal(s92.camera.shotId, 'SHOT_017');
  assert.equal(s92.epauletteMacro.macroTexMode, 'constable');

  const s108 = evaluateDioramaState(111.0);
  assert.equal(s108.camera.shotId, 'SHOT_019');
  assert.ok(s108.plaza.fanPop > 0.9);

  const s125 = evaluateDioramaState(125.5);
  assert.equal(s125.camera.shotId, 'SHOT_020');
  assert.equal(s125.plaza.counterVisible, true);
  assert.equal(s125.plaza.counterMode, '60pct');

  const s140 = evaluateDioramaState(140.5);
  assert.equal(s140.camera.shotId, 'SHOT_022');
  assert.equal(s140.plaza.probationBoxVisible, true);

  const s156 = evaluateDioramaState(156.0);
  assert.equal(s156.camera.shotId, 'SHOT_024');
  assert.equal(s156.activeZones.historyMap, true);
  assert.equal(s156.groom.visible, true);
});

test('Minute 4-5 activates 1971 Rajarbagh night, Swinging Bell, Cutting Mat Naik stencil, and Open PRB Ledger', () => {
  const s200 = evaluateDioramaState(200.0);
  assert.equal(s200.camera.shotId, 'SHOT_028');
  assert.equal(s200.activeZones.night1971, true);
  assert.equal(s200.night.isNightMood, true);

  const s238 = evaluateDioramaState(238.0);
  assert.equal(s238.camera.shotId, 'SHOT_031');
  assert.ok(Math.abs(s238.night.bellSwingRad) <= 0.4);

  const s255 = evaluateDioramaState(255.0);
  assert.equal(s255.camera.shotId, 'SHOT_033');
  assert.equal(s255.activeZones.cuttingMat, true);
  assert.equal(s255.cuttingLedger.stencilVisible, true);
  assert.equal(s255.cuttingLedger.pencilVisible, true);

  const s290 = evaluateDioramaState(290.0);
  assert.equal(s290.camera.shotId, 'SHOT_036');
  assert.equal(s290.activeZones.ledger, true);
  assert.ok(s290.cuttingLedger.ledgerOpen > 0.9);
  assert.ok(s290.cuttingLedger.magnifyU > 0.3);

  const s299 = evaluateDioramaState(299.2);
  assert.ok(s299.cuttingLedger.closingStampPop > 0.5);
});

test('Enhanced shots expose secondary fold, bokeh ECUs, boot macro, diagonal strap, zero dial, key-turn armory & chevron callout', () => {
  const s1_6 = evaluateDioramaState(1.6);
  assert.ok(s1_6.foldProgress > 0.95);
  assert.ok(s1_6.secondaryFoldProgress > 0 && s1_6.secondaryFoldProgress < 1);

  const s13_6 = evaluateDioramaState(13.6);
  assert.equal(s13_6.bootMacro.visible, true);
  assert.ok(s13_6.bootMacro.stepProgress > 0.2);

  assert.equal(evaluateDioramaState(21.6).thanaBokehMode, 'visitor');
  assert.equal(evaluateDioramaState(22.6).thanaBokehMode, 'inspector');

  const s44 = evaluateDioramaState(44.0);
  assert.equal(s44.epauletteMacro.macroTexMode, 'constable_blank');
  assert.equal(s44.epauletteMacro.diagonalMode, false);

  const s66 = evaluateDioramaState(66.5);
  assert.equal(s66.cobaltStage.visible, true);
  assert.equal(s66.cobaltStage.wallRevealU, 1);
  assert.ok(s66.cobaltStage.igpPop > 0.8);

  const s88 = evaluateDioramaState(88.0);
  assert.equal(s88.epauletteMacro.diagonalMode, true);
  assert.equal(s88.epauletteMacro.diagonalPhase, 'ghost_pip');

  const s89 = evaluateDioramaState(89.5);
  assert.equal(s89.epauletteMacro.diagonalPhase, 'ghost_chevrons');

  const s93 = evaluateDioramaState(93.5);
  assert.equal(s93.epauletteMacro.diagonalPhase, 'embroider_police');

  const s120 = evaluateDioramaState(120.0);
  assert.equal(s120.plaza.counterMode, '130_mid');

  const s129 = evaluateDioramaState(129.8);
  assert.equal(s129.plaza.zeroDialVisible, true);

  const s132 = evaluateDioramaState(132.5);
  assert.equal(s132.plaza.directRoadSignVisible, true);

  const s148 = evaluateDioramaState(148.0);
  assert.ok(s148.history.payGradeWriteProgress > 0.4);

  const s192 = evaluateDioramaState(192.0);
  assert.equal(s192.history.secondInspectorVisible, true);

  const s217 = evaluateDioramaState(217.5);
  assert.ok(s217.night.armoryKeyRotZ > 1.0);
  assert.equal(s217.night.armoryDoorRotY, 0);

  const s221 = evaluateDioramaState(221.0);
  assert.ok(s221.night.armoryDoorRotY > 0.5);

  const s255 = evaluateDioramaState(255.0);
  assert.equal(s255.cuttingLedger.epauletteCanvasPhase, 'naik_draw');
  assert.equal(s255.cuttingLedger.chevronCalloutVisible, true);

  const s275 = evaluateDioramaState(275.0);
  assert.equal(s275.cuttingLedger.epauletteCanvasPhase, 'asi_draw');
});

test('Cinematic Bokeh DOF and warm dawn sky progression are calibrated across macro, portrait, and 1971 dawn shots', () => {
  const bootMacro = evaluateDioramaState(13.8);
  assert.ok(bootMacro.camera.dofStrength >= 0.45 && bootMacro.camera.dofStrength <= 0.65);
  assert.ok(bootMacro.camera.dofFocusDist > 1.0 && bootMacro.camera.dofFocusDist < 2.0);

  const ecuVisitor = evaluateDioramaState(21.6);
  assert.ok(ecuVisitor.camera.dofStrength >= 0.55);
  assert.ok(ecuVisitor.camera.dofFocusDist > 1.2 && ecuVisitor.camera.dofFocusDist < 2.2);

  const ocOffice = evaluateDioramaState(185.0);
  assert.ok(ocOffice.activeZones.historyOffice);
  assert.ok(ocOffice.camera.dofStrength >= 0.4 && ocOffice.camera.dofStrength <= 0.55);

  const dawnBell = evaluateDioramaState(238.5);
  assert.equal(dawnBell.camera.shotId, 'SHOT_031');
  assert.equal(dawnBell.camera.skyTopHex, '#583148');
  assert.equal(dawnBell.camera.skyHorizonHex, '#D48A5A');
  assert.ok(dawnBell.night.dawnSkyProgress > 0.7);

  const cuttingMat = evaluateDioramaState(255.0);
  assert.ok(cuttingMat.camera.dofStrength >= 0.45 && cuttingMat.camera.dofStrength <= 0.6);

  const prbLedger = evaluateDioramaState(290.0);
  assert.ok(prbLedger.camera.dofStrength >= 0.35 && prbLedger.camera.dofStrength <= 0.5);
});
