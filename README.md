# 模型评测实验室 · model-eval-lab

用同一组提示词比较不同模型生成的 SVG、网页场景、Blender 脚本和游戏。先读任务要求，再打开产物逐项核对。仓库收录的是可检查的样本，未统一评分。

## 第一次对比，先看第 06 组

[查看三款赛车的 15 项实测结果和复测方法](02-threejs-webgl/06-threejs-racing-spec/README.md)。表内单列网页加载问题，标明测试使用的版本与修补记录。

1. 打开[赛车任务要求](02-threejs-webgl/06-threejs-racing-spec/prompt.zh.txt)。选定一项可以直接判断的行为，例如“跑完三圈后能否重新开始”。
2. 下载仓库，在相同设备和浏览器中逐一打开 [DeepSeek](02-threejs-webgl/06-threejs-racing-spec/deepseek-v4.1-flash/index.html)、[GLM 5.3 Flash](02-threejs-webgl/06-threejs-racing-spec/glm-5.3-flash/index.html) 和 [GLM 5.4](02-threejs-webgl/06-threejs-racing-spec/glm-5.4/index.html) 的本地文件。这里的链接指向源码，运行时需要联网加载 Three.js。
3. 记录按键响应、对手数量、计圈、实时名次和重新开始的表现。白屏时先确认依赖是否加载。未测试、环境阻塞和功能失败应分开记录。

第 06 组的 GLM 5.4 版本有[路面、贴墙物理和加载方式的修补记录](https://github.com/dandan1232/model-eval-lab/commit/b8304cac0fcb3305641ba306d813a2092e824c61)。请区分当前可运行版本和模型首次输出。

## 目录结构

```text
01-svg/            01–03          SVG 生成
02-threejs-webgl/  04–09、21–23   Three.js / WebGL 场景
03-blender/        10–13          Blender 建模与脚本
04-games/          14–20          网页游戏
```

每个任务目录内部约定：

- `prompt.zh.txt` / `prompt.en.txt`：中英双语提示词，两版内容一致；
- `<模型版本>/`：该模型的产物，如 `glm-5.4/`、`glm-5.3-flash/`、`deepseek-v4.1-flash/`；
- 参考图放在 `reference/`（Blender 类任务）或分类目录的 `references/` 下，同一轮对比共用同一组图片。

02、03、09、15、16 等属于批量题：提示词按行逐条发送，开头方括号内是发送方式的说明，不改动原文。

## 任务索引

| # | 任务 | 类型 | 产出 |
|---|---|---|---|
| 01 | 鹈鹕骑自行车 | SVG | 全部 |
| 02 | 动物做某事（30 条） | SVG | — |
| 03 | 动物 × 载具（48 条） | SVG | — |
| 04 | 三维鹈鹕（WebGL） | WebGL | 全部 |
| 05 | 霓虹赛车 | WebGL | 全部 |
| 06 | [街机赛车（完整规格）](02-threejs-webgl/06-threejs-racing-spec/README.md) | WebGL | 全部 |
| 07 | 太阳系 | WebGL | — |
| 08 | Yonkers 机甲（需 OSM 数据） | WebGL | — |
| 09 | 黑洞 / 路径追踪 / 流体（3 条） | WebGL 着色 | — |
| 10 | 鹈鹕三步建模 | Blender | — |
| 11 | 图像→模型：法贝热彩蛋 | Blender | — |
| 12 | 单次 bpy 脚本重建 | Blender | glm-5.3-flash、glm-5.4 |
| 13 | 渲染–精修–MCP | Blender | — |
| 14 | 飞行游戏 | 游戏 | — |
| 15 | 开放题（2 条） | 游戏 | — |
| 16 | 街机 Doom（3 档难度） | 游戏 | — |
| 17 | 巨龙国度 | 游戏 | — |
| 18 | 战斗法师 | 游戏 | — |
| 19 | /swarm 多智能体 | 游戏 | — |
| 20 | Tree appreciator / 浣熊劫案 | 游戏 | — |
| 21 | 诗句：明月松间照，清泉石上流 | WebGL | 全部 |
| 22 | 诗句：大漠孤烟直，长河落日圆 | WebGL | [0/3 · 暂缺](02-threejs-webgl/poem-results.md) |
| 23 | 诗句：孤舟蓑笠翁，独钓寒江雪 | WebGL | [0/3 · 暂缺](02-threejs-webgl/poem-results.md) |

「全部」指 `deepseek-v4.1-flash`、`glm-5.3-flash`、`glm-5.4` 三个模型；「—」表示目前只提交了提示词，产出待补。21–23 为本仓库新增的诗句系列。

## 查看产出

- **SVG**：浏览器直接打开 `.svg` 文件。
- **网页**：双击对应目录下的 `index.html`。多数页面从 CDN 加载 three.js，联网即可运行；`02-threejs-webgl/05-neon-racer/deepseek-v4.1-flash/` 是完整工程，自带 bundle、字体与第三方许可证。
- **Blender**：在 Blender 5.0 中执行脚本，例如

  ```sh
  blender --background --python 03-blender/12-bpy-one-shot/glm-5.4/out.py
  ```

## 已评测模型

| 目录名 | 说明 |
|---|---|
| `deepseek-v4.1-flash` | DeepSeek |
| `glm-5.3-flash` | 智谱 GLM |
| `glm-5.4` | 智谱 GLM |

## 参考素材

- `03-blender/12-bpy-one-shot/reference/cat-robot-4k.png`：12 号任务的共用参考图；
- `03-blender/references/zhipu-character/`：同一角色的多视角参考图，供图像→模型类任务共用。

## 说明

- 产出按模型原始输出归档，仅做必要的可运行性修补，不改动题意。
- 任务 01–20 沿用原清单，21–23 为本地新增；批量题的开头说明保留了原文措辞。

## 记录一次对比

建议每次记录任务编号、模型版本、提示词语言、运行环境、是否重试、修补记录及可复查证据。缺少的信息写“未知”。索引里的“全部”只表示收齐三份产物。

| 核对项 | 实际结果 | 证据 |
| --- | --- | --- |
| 任务要求与输入是否一致 | 待核对 | 提示词或参考图 |
| 原始结果能否直接运行 | 待核对 | 首次运行记录或阻塞原因 |
| 修补后哪些行为发生了变化 | 待核对 | 变更记录及复测结果 |

## 贡献者

- dandan1232
- aut-rain

## 许可证

本项目采用 [MIT 许可证](LICENSE)。
