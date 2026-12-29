# 06 · 街机赛车实测

[中文要求](prompt.zh.txt) · [英文要求](prompt.en.txt) · [复测脚本](check.cjs) · [任务索引](../../README.md)

2026-12-29，在同一台 Windows 电脑上使用 Chrome 159.0.8154.113、960 × 540 视口和软件 WebGL 渲染。以下结果只说明固定输入下的游戏逻辑。未评价帧率、驾驶手感或实际跑完全程的难度。

| 检查项 | DeepSeek V4.1 Flash | GLM 5.3 Flash | GLM 5.4 修补后 |
| --- | --- | --- | --- |
| 操控 | 通过。W 后速度 7.227，A、D 转向量 +0.718、−0.928，S 后从 6.855 降到 1.878 | 通过。W 后 11.363，转向 +0.600、−0.900，S 后从 8.921 降到 5.342 | 通过。W 后 9.987，转向 −1、+1，S 后从 9.646 降到 6.785 |
| 三个对手 | 通过。行进距离分别增加 9.009、6.903、6.862 | 通过。起步相同，多跑 400 步后分别前进 0.22204、0.21566、0.20965 圈 | 通过。行进距离增加 12.118、12.122、12.019 |
| 三圈结束 | 通过。累计 0→1→2→3 圈，第三圈切至 finished | 通过。经过半圈检查点再越线，累计 0→1→2→3，切至 over | 通过。沿中心线取样，累计 0→1→2→3，切至 finished |
| 名次 | 通过。计分板从 4 变 1 | 通过。计分板从 4th 变 1st | 通过。计分板从 4 变 1 |
| 重开 | 通过。点 restartButton 后进入 countdown，完成圈数归零，结果页隐藏 | 通过。点 againBtn 后进入 count，归零并隐藏结果页 | 通过。点 restart 后进入 countdown，归零并隐藏结果页 |

## 样本与加载条件

- [DeepSeek 首次归档版](https://github.com/dandan1232/model-eval-lab/blob/5a6ea0987ac8f57eb22da7109f1f160f89a9305c/02-threejs-webgl/06-threejs-racing-spec/deepseek-v4.1-flash/index.html) 使用 Three.js 0.152.2。直接打开文件加载成功。
- [GLM 5.3 Flash 首次归档版](https://github.com/dandan1232/model-eval-lab/blob/5a6ea0987ac8f57eb22da7109f1f160f89a9305c/02-threejs-webgl/06-threejs-racing-spec/glm-5.3-flash/index.html) 使用 0.149.0。直接打开时 24 秒内未完成页面加载。
- [GLM 5.4 测试版](https://github.com/dandan1232/model-eval-lab/blob/b8304cac0fcb3305641ba306d813a2092e824c61/02-threejs-webgl/06-threejs-racing-spec/glm-5.4/index.html) 使用 0.128.0。直接打开也在 24 秒后超时。[首次归档文件](https://github.com/dandan1232/model-eval-lab/blob/5a6ea0987ac8f57eb22da7109f1f160f89a9305c/02-threejs-webgl/06-threejs-racing-spec/glm-5.4/index.html) 未测，不能把本次数据算入首次输出。[修补差异](https://github.com/dandan1232/model-eval-lab/commit/b8304cac0fcb3305641ba306d813a2092e824c61)涉及路面、贴墙和依赖加载。

归档前的模型重试次数和实际发出的题干语言未知。加载超时单独记为“阻塞”。表中三列都使用各自指定版本的本地脚本复测。缺少测试记录记“未测”，运行后断言不满足才记“失败”。

## 怎样复查

用 Node.js 22 和 Playwright 1.65.1 在独立测试环境运行。让 Node 能找到 `playwright`，可用 `CHROME_PATH` 指定 Chrome 可执行文件。把三个版本的 `three.min.js` 分别命名为 `three-0.152.2.js`、`three-0.149.0.js`、`three-0.128.0.js` 放入同一目录。可以从样本标注的 CDN 或对应版本的 three 包中取得。

在本目录执行 `node check.cjs <依赖目录>`。脚本只在内存中的页面副本接入测试函数，替换外部加载，暂停自动逐帧渲染。控制台按模型输出原始数值，任一断言失败都会返回非零退出码。

1. 按 1/60 秒步长，依次施加 W 48 步、A 8 步、D 20 步和 S 7 步。比较各自的速度与方向变化。不同样本的内部单位和正方向不同，不能按数值大小跨模型评分。
2. 比较三辆对手车移动前后的赛道进度，再把玩家进度放在队首，核对页面名次数值。
3. 按各自的赛道坐标输入检查点，用样本自身的计圈函数判断结束。GLM 5.3 Flash 直接调用原结果页函数，未测试过场等待时间。最后触发页面上的重开按钮，核对倒计时、圈数和结果页状态。
