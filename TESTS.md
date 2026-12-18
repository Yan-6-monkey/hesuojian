# 归档恢复测试 · 2026-12-19

从归档包解出历史页面和脚本后，用恢复出的 V26、V27 重跑测试。运行环境为 Windows、Node.js 26.14.0、Microsoft Edge、Playwright 1.62.1 和 sharp 0.35.6。

## 复测方法

从仓库根目录运行以下命令。依赖安装在本地测试目录。使用已安装的 Microsoft Edge。请在新的恢复目录里运行，脚本会写出 GIF 和 PNG。

```sh
python restore.py --extract check
cd check/dev
npm install --no-save playwright@1.62.1 sharp@0.35.6
cd v27
node test.cjs
cd ../v26
node test.cjs
```

根目录 tests 放置两份测试以及无损 WebP 导出脚本的可阅读副本。实际运行时应使用解包得到的 dev 目录，保证相对路径正确。

## 本次运行输出

```text
Verified 27 versions, 143 archived files. V27 rebuild is byte-identical.
All stills and the other five animations match v26
x bounds and largest swing [ 23.21328254524243, 854.6384087465703, 179.18670870350604 ]
60 frames, 6s loop 2620883
export 1204662
export 9523286
[ 200, 200, true ]
320 568 true
844 390 true
1360 840 true
finale + personalized saved marks + persistence OK
```

- V27 与 V26 对照六张静态海报，对其余五张动画抽查归一化时间 0.14 和 0.63。旧柳的最大横向摆幅约 179 个设计单位。
- V26 从预置进度进入终卷，检查海报数量、近观切换、输出尺寸、个人印记和进度持久化。包含 390 × 844 视口及上列额外尺寸。
- 本机重导的两张 GIF 与开发时留存文件逐字节一致。不同字体、浏览器版本和图形环境可能导致跨机像素差异。实际读者体验、网络可达性和各机型实况识别均不在这些断言范围内。

| 输出 | SHA-256 |
| --- | --- |
| V27 舊柳 · 60 帧，6 秒 | `bcfb3a779b444f1ccaeccb00e184f2e11d87be863a36f5902134782e52cec35f` |
| V26 流觴 · 200 帧，12 秒 | `579bb54a67e73711513bc0c43c43c10bfcd31b52794d8aea8bab934fa29f61f7` |

