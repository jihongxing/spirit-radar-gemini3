# 数据库迁移执行脚本
# Database Migration Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Spirit Radar - 数据库迁移脚本" -ForegroundColor Cyan
Write-Host "Message Features Migration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 配置数据库连接信息
$DB_HOST = "localhost"
$DB_PORT = "3306"
$DB_NAME = "spirit_radar"
$DB_USER = "root"

# 迁移文件路径
$MIGRATION_FILE = "prisma\migrations\20251126_message_features.sql"

Write-Host "数据库配置:" -ForegroundColor Yellow
Write-Host "  Host: $DB_HOST" -ForegroundColor White
Write-Host "  Port: $DB_PORT" -ForegroundColor White
Write-Host "  Database: $DB_NAME" -ForegroundColor White
Write-Host "  User: $DB_USER" -ForegroundColor White
Write-Host ""

# 检查文件是否存在
if (-Not (Test-Path $MIGRATION_FILE)) {
    Write-Host "错误: 迁移文件不存在: $MIGRATION_FILE" -ForegroundColor Red
    exit 1
}

Write-Host "✓ 迁移文件已找到: $MIGRATION_FILE" -ForegroundColor Green
Write-Host ""

# 提示用户确认
Write-Host "警告: 此操作将修改数据库结构" -ForegroundColor Yellow
Write-Host "将创建以下表:" -ForegroundColor Yellow
Write-Host "  - message_favorites" -ForegroundColor White
Write-Host "  - message_forwards" -ForegroundColor White
Write-Host "  - message_recalls" -ForegroundColor White
Write-Host "  - message_search_index" -ForegroundColor White
Write-Host "  - audio_waveforms" -ForegroundColor White
Write-Host "  - video_preload_cache" -ForegroundColor White
Write-Host ""

$confirmation = Read-Host "是否继续执行迁移? (y/n)"

if ($confirmation -ne 'y') {
    Write-Host "迁移已取消" -ForegroundColor Yellow
    exit 0
}

# 提示输入密码
$DB_PASSWORD = Read-Host "请输入MySQL密码" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($DB_PASSWORD)
$PlainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

Write-Host ""
Write-Host "开始执行迁移..." -ForegroundColor Cyan
Write-Host ""

# 执行迁移
$mysqlCommand = "mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$PlainPassword $DB_NAME"

try {
    Get-Content $MIGRATION_FILE | & mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$PlainPassword $DB_NAME
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "✓ 迁移执行成功!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "下一步:" -ForegroundColor Yellow
        Write-Host "  1. 运行: npx prisma generate" -ForegroundColor White
        Write-Host "  2. 重启应用服务器" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "迁移执行失败，请检查错误信息" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host ""
    Write-Host "迁移执行出错: $_" -ForegroundColor Red
    exit 1
}
