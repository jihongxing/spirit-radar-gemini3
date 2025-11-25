# Docker MySQL 数据库迁移脚本
# Database Migration Script for Docker MySQL

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Spirit Radar - Docker MySQL 迁移脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 配置
$CONTAINER_NAME = "mysql"  # Docker容器名称（根据实际情况修改）
$DB_NAME = "spirit_radar"
$DB_USER = "root"
$MIGRATION_FILE = "prisma\migrations\20251126_message_features.sql"

Write-Host "Docker配置:" -ForegroundColor Yellow
Write-Host "  容器名称: $CONTAINER_NAME" -ForegroundColor White
Write-Host "  数据库: $DB_NAME" -ForegroundColor White
Write-Host "  用户: $DB_USER" -ForegroundColor White
Write-Host ""

# 检查Docker是否运行
Write-Host "检查Docker状态..." -ForegroundColor Cyan
try {
    docker ps | Out-Null
    Write-Host "✓ Docker正在运行" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker未运行，请先启动Docker" -ForegroundColor Red
    exit 1
}

# 检查MySQL容器是否存在
Write-Host "检查MySQL容器..." -ForegroundColor Cyan
$containerExists = docker ps -a --filter "name=$CONTAINER_NAME" --format "{{.Names}}"

if (-not $containerExists) {
    Write-Host "✗ 找不到名为 '$CONTAINER_NAME' 的容器" -ForegroundColor Red
    Write-Host ""
    Write-Host "可用的容器:" -ForegroundColor Yellow
    docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    Write-Host ""
    Write-Host "请修改脚本中的 CONTAINER_NAME 变量" -ForegroundColor Yellow
    exit 1
}

# 检查容器是否运行中
$containerStatus = docker ps --filter "name=$CONTAINER_NAME" --format "{{.Names}}"
if (-not $containerStatus) {
    Write-Host "✗ 容器 '$CONTAINER_NAME' 未运行" -ForegroundColor Red
    Write-Host "正在启动容器..." -ForegroundColor Yellow
    docker start $CONTAINER_NAME
    Start-Sleep -Seconds 3
}

Write-Host "✓ MySQL容器正在运行" -ForegroundColor Green
Write-Host ""

# 检查迁移文件
if (-Not (Test-Path $MIGRATION_FILE)) {
    Write-Host "✗ 迁移文件不存在: $MIGRATION_FILE" -ForegroundColor Red
    exit 1
}

Write-Host "✓ 迁移文件已找到" -ForegroundColor Green
Write-Host ""

# 提示用户确认
Write-Host "将创建以下表:" -ForegroundColor Yellow
Write-Host "  - message_favorites (消息收藏)" -ForegroundColor White
Write-Host "  - message_forwards (转发记录)" -ForegroundColor White
Write-Host "  - message_recalls (撤回记录)" -ForegroundColor White
Write-Host "  - message_search_index (搜索索引)" -ForegroundColor White
Write-Host "  - audio_waveforms (音频波形)" -ForegroundColor White
Write-Host "  - video_preload_cache (视频缓存)" -ForegroundColor White
Write-Host ""

$confirmation = Read-Host "是否继续执行迁移? (y/n)"

if ($confirmation -ne 'y') {
    Write-Host "迁移已取消" -ForegroundColor Yellow
    exit 0
}

# 提示输入密码
$DB_PASSWORD = Read-Host "请输入MySQL密码"
Write-Host ""

# 执行迁移
Write-Host "开始执行迁移..." -ForegroundColor Cyan
Write-Host ""

try {
    # 将SQL文件复制到容器
    Write-Host "1. 复制迁移文件到容器..." -ForegroundColor Yellow
    docker cp $MIGRATION_FILE ${CONTAINER_NAME}:/tmp/migration.sql
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ 文件复制成功" -ForegroundColor Green
    } else {
        throw "文件复制失败"
    }
    
    # 在容器中执行SQL
    Write-Host "2. 执行SQL迁移..." -ForegroundColor Yellow
    $execCommand = "mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME < /tmp/migration.sql"
    docker exec -i $CONTAINER_NAME sh -c $execCommand
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ SQL执行成功" -ForegroundColor Green
    } else {
        throw "SQL执行失败"
    }
    
    # 清理临时文件
    Write-Host "3. 清理临时文件..." -ForegroundColor Yellow
    docker exec $CONTAINER_NAME rm /tmp/migration.sql
    Write-Host "   ✓ 清理完成" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✓ 迁移执行成功!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    
    # 验证表是否创建
    Write-Host "验证迁移结果..." -ForegroundColor Cyan
    $verifyCommand = "mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME -e `"SHOW TABLES LIKE 'message_%';`""
    docker exec $CONTAINER_NAME sh -c $verifyCommand
    
    Write-Host ""
    Write-Host "下一步:" -ForegroundColor Yellow
    Write-Host "  1. 运行: npx prisma generate" -ForegroundColor White
    Write-Host "  2. 运行示例: npx ts-node src\examples\message-service-demo.ts" -ForegroundColor White
    Write-Host ""
    
} catch {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "✗ 迁移执行失败" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "错误: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}
