const { chromium } = require('playwright')
const fs = require('node:fs')
const { resolve } = require('node:path')
const root = __dirname
const deps = process.argv[2]
if (!deps) throw Error('请指定存放三个版本 three.min.js 的目录，见同目录 README。')
const entries = [
  [
    'deepseek-v4.1-flash',
    '0.152.2',
    '  // Initialize the grid.',
    function () {
      resetRace()
      for (let i = 0; i < 190; i++) updateCountdown(1 / 60)
      const read = () => [player.vel.length(), player.steer]
      const ai = () => ais.map((c) => c.distance)
      const frame = () => updateRace(1 / 60)
      const laps = () => {
        resetRace()
        for (let i = 0; i < 190; i++) updateCountdown(1 / 60)
        const out = []
        for (let j = 0; j <= 3; j++) {
          for (const f of j ? [0.25, 0.5, 0.75, 0.99, 0.001] : [0.001]) {
            state.raceTime += 3
            updatePlayerTrackProgress({ arc: f * TRACK_LENGTH, lateral: 0 }, 1 / 60)
            updatePlayerLapMarks()
          }
          out.push([getCompletedLaps(player), state.mode])
        }
        return out
      }
      return {
        read,
        ai,
        frame,
        laps,
        rank: () => Number(ui.positionNumber.textContent),
        pass: () => {
          player.distance = Math.max(...ai()) + 10
          frame()
        },
        restart: () => [
          state.mode,
          getCompletedLaps(player),
          ui.finishScreen.getAttribute('aria-hidden'),
        ],
      }
    },
  ],
  [
    'glm-5.3-flash',
    '0.149.0',
    'restart();\ntick();',
    function () {
      restart()
      state = 'race'
      const read = () => [player.vel.length(), player.steer]
      const ai = () => cars.filter((c) => c.isAI).map((c) => c.u)
      const frame = () => {
        updatePlayer(1 / 60)
        cars.filter((c) => c.isAI).forEach((c) => updateAI(c, 1 / 60))
        updateHUD(1 / 60)
      }
      const laps = () => {
        restart()
        state = 'race'
        const out = [[player.lap, state]]
        for (let j = 0; j < 3; j++) {
          for (const u of [0.5, 0.98, 0.003]) {
            raceTime += 4
            player.lapIdx = Math.round(u * NS)
            player.pos.copy(sP[player.lapIdx])
            locate(player)
          }
          out.push([player.lap, state])
        }
        if (state === 'over') showEnd()
        return out
      }
      return {
        read,
        ai,
        frame,
        laps,
        rank: () => hudPos.textContent,
        longer: () => {
          for (let i = 0; i < 400; i++) cars.filter((c) => c.isAI).forEach((c) => updateAI(c, 1 / 60))
          return ai()
        },
        pass: () => {
          player.u = 0.25
          updateHUD(1 / 60)
        },
        restart: () => [state, player.lap, overlayEl.classList.contains('hidden')],
      }
    },
  ],
  [
    'glm-5.4',
    '0.128.0',
    'requestAnimationFrame(loop);\n</script>',
    function () {
      startRace()
      stepSim(0, 3.1)
      const read = () => [Math.hypot(player.vx, player.vz), player.steer]
      const ai = () => cars.filter((c) => c.isAI).map((c) => c.dist)
      const frame = () => {
        stepSim(1 / 60, 1 / 60)
        updateHud()
      }
      const laps = () => {
        startRace()
        stepSim(0, 3.1)
        const out = [[player.lapsDone, state]]
        for (let j = 0; j < 3; j++) {
          for (const phase of [0.01, 0.25, 0.5, 0.75, 0.99, 1.01]) {
            const i = Math.round((SLINE + phase * L) / ds) % N
            player.idx = i
            player.x = px[i]
            player.z = pz[i]
            trackInfo(player)
            raceT += 3
            stepSim(0, 0)
          }
          out.push([player.lapsDone, state])
        }
        for (let i = 0; i < 120; i++) stepSim(1 / 60, 1 / 60)
        updateResults()
        return out
      }
      return {
        read,
        ai,
        frame,
        laps,
        rank: () => el.posN.textContent,
        pass: () => {
          player.dist = Math.max(...ai()) + 20
          stepSim(0, 0)
          updateHud()
        },
        restart: () => [state, player.lapsDone, $('results').classList.contains('hidden')],
      }
    },
  ],
]
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'],
  })
  console.log('Chrome', browser.version())
  try {
    for (const [i, [model, version, mark, adapter]] of entries.entries()) {
      const p = await browser.newPage({ viewport: { width: 960, height: 540 } })
      p.setDefaultTimeout(15000)
      p.on('pageerror', (e) => (console.error(model, String(e)), (process.exitCode = 1)))
      const original = fs.readFileSync(resolve(root, model, 'index.html'), 'utf8').replace(/\r/g, '')
      if (!original.includes(mark)) throw Error('样本已变更，请更新测试定位点 ' + mark)
      // 只在内存里挂接适配器，原始 HTML 保持不变。
      const html = original.replace(mark, () => 'window.__probe = ' + adapter.toString() + ';\n' + mark)
      await p.route('**/*', (r) =>
        r.request().url().includes('three.min.js')
          ? r.fulfill({
              path: resolve(deps, 'three-' + version + '.js'),
              contentType: 'application/javascript',
            })
          : r.abort(),
      )
      try {
        await p.setContent('<script>window.requestAnimationFrame=()=>1</script>' + html, {
          waitUntil: 'load',
        })
        await p.waitForFunction(() => typeof window.__probe === 'function', null, { polling: 100 })
        if (i === 0)
          await p.waitForFunction(
            () => document.getElementById('boot')?.classList.contains('hidden'),
            null,
            { polling: 100, timeout: 4000 },
          )
        const facts = await p.evaluate(() => {
          const x = window.__probe()
          window.testRun = x
          function run(key, n) {
            dispatchEvent(new KeyboardEvent('keydown', { code: key }))
            for (let j = 0; j < n; j++) x.frame()
            dispatchEvent(new KeyboardEvent('keyup', { code: key }))
            return x.read().map((v) => +v.toFixed(3))
          }
          x.frame()
          const from = x.ai(),
            before = x.rank(),
            w = run('KeyW', 48),
            a = run('KeyA', 8),
            d = run('KeyD', 20),
            s = run('KeyS', 7)
          const progress = x.ai().map((n, j) => +(n - from[j]).toFixed(5))
          x.pass()
          return {
            three: THREE.REVISION,
            w,
            a,
            d,
            s,
            progress,
            rank: [before, x.rank()],
            later: x.longer?.().map((n, j) => +(n - from[j]).toFixed(5)),
            laps: x.laps(),
          }
        })
        console.log(model, JSON.stringify(facts))
        const button = p.locator(['#restartButton', '#againBtn', '#restart'][i])
        await button.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {})
        if (await button.isVisible()) {
          await button.evaluate((el) => el.click())
          const result = await p.evaluate(() => testRun.restart())
          console.log(model, 'Restart', result)
          const ok =
            facts.w[0] > 0 &&
            facts.a[1] * facts.d[1] < 0 &&
            facts.s[0] < facts.d[0] &&
            facts.progress.length === 3 &&
            facts.progress.every((n) => n > 0) &&
            new Set(facts.later || facts.progress).size === 3 &&
            parseInt(facts.rank[0]) === 4 &&
            parseInt(facts.rank[1]) === 1 &&
            facts.laps.map((step) => step[0]).join() === '0,1,2,3' &&
            ['finished', 'over'].includes(facts.laps[3][1]) &&
            ['countdown', 'count'].includes(result[0]) &&
            result[1] === 0 &&
            String(result[2]) === 'true'
          if (!ok) throw Error('结果不符合对照表，请查看上方数据')
        } else throw Error('结果页未显示重开按钮')
      } catch (e) {
        console.error(model, e.message.slice(0, 360))
        process.exitCode = 1
      }
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
