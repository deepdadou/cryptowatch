# cryptowatch - GitHub 推送指南

## 方式一：手动推送（如有 GitHub Token）

```bash
cd ~/.qclaw/workspace/cryptowatch

# 设置远程（替换 YOUR_TOKEN 为你的 GitHub Personal Access Token）
git remote set-url origin https://YOUR_TOKEN@github.com/deepdadou/cryptowatch.git

# 推送
git push -u origin main
```

## 方式二：在 GitHub 网页创建仓库后推送

1. 访问 https://github.com/new
2. 创建名为 `cryptowatch` 的仓库（不要勾选 README）
3. 在终端执行：

```bash
cd ~/.qclaw/workspace/cryptowatch
git remote set-url origin https://github.com/deepdadou/cryptowatch.git
git push -u origin main
```

## 方式三：克隆现有仓库后开发

```bash
# 先在 GitHub 创建仓库，然后克隆
git clone https://github.com/deepdadou/cryptowatch.git
cd cryptowatch
# 然后把 src/ bin/ 等文件复制进去
```
