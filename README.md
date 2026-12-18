# Morz Weather

Morz Weather 是一款在 Morz 右侧面板中以手机天气应用风格展示完整天气信息的插件，提供实时天气、逐小时预报、未来 7 天预报、空气质量、天气预警、生活指数，以及根据体感温度生成的穿衣提醒。

数据源为[和风天气 QWeather](https://dev.qweather.com/)。插件本身不包含任何 API Key、私钥或私有主机地址，所有凭据由用户在插件设置中填写。

## 功能特性

- 顶部天气卡：城市、日期、大号温度、天气现象、体感温度、当日最高/最低温、空气质量，背景随天气状况变化
- 天气预警横幅（接口返回时显示）
- 未来 24 小时逐时预报（支持横向滚动，显示降水量）
- 未来 7 天预报（昼夜图标、温度区间条）
- 日出/日落进度与月相
- 天气详情：湿度、风向风力风速、气压、能见度、降水量、云量、露点、紫外线指数
- 空气质量：AQI 分级、首要污染物、PM2.5 / PM10 / O₃ / NO₂ / SO₂ / CO
- 穿衣提醒：按体感温度给出穿衣建议，并结合雨雪、大风、紫外线、空气质量追加提示，同时展示和风穿衣指数原文
- 14 项生活指数（运动、洗车、穿衣、钓鱼、紫外线、旅游、感冒等）
- 状态栏实时温度（点击打开面板）、刷新命令、自动刷新
- 面板样式跟随 Morz 当前主题，包括亮色/暗色模式与自定义配色

## 使用方法

1. 在右侧栏空白处右键勾选「天气」，或在命令面板执行宿主为面板自动生成的打开命令
2. 点击状态栏天气项也可以打开面板
3. 面板顶部栏左侧显示天气图标、插件名和数据来源，右侧提供无边框的刷新和设置按钮；设置按钮优先打开宿主的插件设置页，确保已保存的配置能正确带入
4. 命令面板执行「刷新天气」可手动刷新
5. 面板底部也有「刷新」按钮

可通过 **设置 → 插件 → 天气** 修改城市、认证方式和显示选项。

## 设置

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| 城市名称或城市 ID | `北京` | 中文城市名（如 `北京`）或和风天气城市 ID（如 `101010100`） |
| 使用的认证方式 | `JWT / Ed25519` | `JWT / Ed25519` 或 `API Key (free plan)` |
| 【API Key】API Key | 空 | 和风天气控制台的 API Key |
| 【API Key】API 主机 | `devapi.qweather.com` | API Key 订阅对应的主机 |
| 【JWT】凭据 ID (kid) | 空 | JWT 凭据的 kid |
| 【JWT】项目 ID (sub) | 空 | JWT 凭据的项目 ID |
| 【JWT】API 主机 | 空 | JWT 订阅对应的主机（需要在控制台查看，没有通用默认值） |
| 【JWT】Ed25519 私钥 (PEM) | 空 | PKCS#8 格式私钥；可粘贴为一行，`\n` 会自动还原为换行 |
| 自动刷新间隔（分钟） | `30` | 5–180；仅在面板打开时刷新 |
| 温度单位 | 摄氏度 | 摄氏度 / 华氏度 |
| 显示空气质量 / 生活指数 / 天气预警 | 开启 | 各分区开关 |
| 显示顶部栏（刷新与设置按钮） | 开启 | 控制面板顶部的插件名称、刷新按钮和设置按钮 |
| 在控制台打印 HTTP 响应 | 关闭 | 排查问题时使用；URL 中的 Key、Token 和城市参数会自动脱敏 |

> **认证方式：** 两组凭据字段同时显示、相互独立、分别存储。选择哪种认证方式只决定实际使用哪一组；另一组即使填写了也不会被调用。

> **隐私：** 所有敏感字段（`apiKey`、`kid`、`projectId`、`jwtHost`、`privateKeyPem`）均为密钥字段，由宿主存入系统钥匙串，不写入设置 JSON。

> **提示：** 未填写必填凭据时，面板显示「尚未配置天气服务」及具体提示，不会弹出错误提示，也不会发起网络请求。

## 下载安装

### 通过插件市场安装（推荐）

1. 打开 Morz 的 **设置 → 插件 → 插件市场**
2. 搜索 `Weather` 或 `天气`
3. 点击安装，并在插件列表中启用「天气」
4. 按应用提示重启 Morz

如果市场里搜不到，也可以使用「从仓库安装…」输入插件仓库地址。

### 手动安装

1. 从 GitHub Release 下载 `morz-weather-v<版本号>.zip` 并解压
2. 把 `manifest.json`、`main.js`、`styles.css` 三个文件复制到插件目录下的 `morz.weather/` 文件夹
3. 重启 Morz

## 开发指南

1. 克隆仓库：

    ```bash
    git clone https://github.com/TracingOrigins/morz-weather-plugin.git
    cd morz-weather-plugin
    ```

2. 将 `.env.example` 复制为 `.env`，并设置 `MORZ_PLUGINS_PATH` 为 Morz 插件目录：

    ```text
    MORZ_PLUGINS_PATH=C:/Users/YourName/AppData/Roaming/com.morz.editor/plugins
    ```

3. 安装依赖并构建：

    ```bash
    npm install          # 安装依赖
    npm run build        # 同步版本、构建 dist、审计、同步根目录并部署
    ```

`npm run build` 会生成 `dist/`，并将 `main.js`、`manifest.json`、`styles.css` 部署到 `<MORZ_PLUGINS_PATH>/morz.weather/`。没有 `.env` 时会自动跳过部署。

源码位于 `src/`，根目录的 `main.js` / `styles.css` 和 `dist/` 中的文件由构建生成，不要手动编辑。

## 支持与帮助

如果这个插件对您有帮助，请考虑：

- ⭐ **给仓库“点星”**
- 🐛 使用 [bug 报告模板](https://github.com/TracingOrigins/morz-weather-plugin/issues/new?template=bug_report.md) 提交错误报告
- 💡 使用 [功能请求模板](https://github.com/TracingOrigins/morz-weather-plugin/issues/new?template=feature_request.md) 提交功能建议
- ❓ 在 [讨论区](https://github.com/TracingOrigins/morz-weather-plugin/discussions) 提问或分享想法
- 📝 参阅 [贡献指南](https://github.com/TracingOrigins/morz-weather-plugin/blob/main/docs/contributing/contributing.zh.md)，为本项目贡献代码或文档
- 💰 为开发者提供[赞助](https://support.tracingorigins.top/zh)（如果可用）
