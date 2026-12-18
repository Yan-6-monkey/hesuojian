# 《何所见》开发归档 · V27

[在线体验](https://yan-6-monkey.github.io/hesuojian/) · [版本日志](CHANGELOG.md) · [设计取舍](DESIGN.md) · [代码定位](CODEMAP.md) · [验收记录](TESTS.md)

《何所见》是一部《世说新语》互动绘本。五位主角的目录引用八则故事，共三十二帧。阅读后可勾勒人物、择句点睛，读完一个人的全部篇目后解锁个人藏帖。八篇读完开放终卷《流觴》。

## 下次从哪里开始

本分支 `archive/v27` 保存 2026 年 12 月 18 日课程定稿及其开发过程。网站从 `main` 发布。两边初始的 `index.html` 完全相同。修改前先检查主分支有无更新。开发时从合适的基线另开分支，保留此处的校验值和历史材料。不要把整份归档合入站点根目录。

- 直接运行请下载 [index.html](index.html)，用现代浏览器打开。进度和笔迹存储在浏览器本地。
- 要理解开发原因，先看 CHANGELOG 和 DESIGN。要改代码，先看 CODEMAP，再打开 [src/book.html.in](src/book.html.in)。它与单文件只有两处资源占位符的差异。
- 要复现旧版本，按下文解包。初稿与 V01 至 V26 中有独立文件的版本共 26 份，定稿在根目录。缺少独立 V14，未虚构对应文件。
- [versions.json](versions.json) 对应每版文件名、字节数与 SHA-256。[history.sha256](history.sha256) 记录归档内全部 143 个文件的校验值。

## 恢复与开发

使用 Python 3.9 或更新版本，无需额外安装 Python 依赖。先下载本分支，进入仓库根目录。

```sh
git clone --depth 1 --branch archive/v27 https://github.com/Yan-6-monkey/hesuojian.git
cd hesuojian
python restore.py
python restore.py --extract restored
```

第一条 Python 命令只检查文件。第二条写入一个全新目录，已存在时退出。恢复后的 versions 存放历史 HTML，studies 收录五帖、杯形及运动样稿，dev 收录各阶段的绘制、构建、导出与测试脚本。脚本保留当时的目录假设，部分早期脚本依赖历史环境。体验旧版时直接打开对应 HTML 即可。恢复目录还会生成仅含 index.html 的离线压缩包。

建议先校验原始版本，再修改模板。以下命令读取本分支的原始 index.html 补回字体与音频，生成新的单文件，不覆盖已有文件。

```sh
python restore.py --build next.html
```

如果更换字体或音频，需要一起更新资源提取与校验逻辑。修改内容时检查共享篇目、每个入口的点睛依据、目录顺序和藏帖条件。保留阅读进度兼容性，避免随意调整既有篇目编号。

## 部分阶段留影

| V05 竖轴选人 | V24 五帖试样 |
| --- | --- |
| ![五人竖轴构图](evidence/v05.png) | ![五帖](evidence/v24.png) |
| V26 流觞近观 | V27 旧柳四个时刻 |
| ![杯形与尾流](evidence/v26.png) | ![枝条风动](evidence/v27.png) |

本仓库只公开作品和技术记录。开发者自测与脚本结果不能代表真实用户的学习效果。
