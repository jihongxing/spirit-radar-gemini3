# 🐳 Docker MySQL 迁移指南

## 快速执行迁移

### 方式1: 使用自动化脚本（推荐）

```powershell
cd apps\backend
.\scripts\run-migration-docker.ps1
```

### 方式2: 手动执行命令

```powershell
# 1. 查看运行中的MySQL容器
docker ps | findstr mysql

# 2. 复制SQL文件到容器（替换 mysql 为你的容器名）
docker cp prisma\migrations\20251126_message_features.sql mysql:/tmp/migration.sql

# 3. 执行迁移（替换密码）
docker exec -i mysql mysql -uroot -p你的密码 spirit_radar < prisma\migrations\20251126_message_features.sql

# 或者进入容器执行
docker exec -it mysql mysql -uroot -p spirit_radar

# 然后在MySQL中执行
source /tmp/migration.sql;

# 4. 验证
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "SHOW TABLES LIKE 'message_%';"
```

### 方式3: 使用docker-compose（如果有）

```powershell
# 1. 复制文件
docker-compose cp prisma\migrations\20251126_message_features.sql mysql:/tmp/migration.sql

# 2. 执行
docker-compose exec mysql mysql -uroot -p spirit_radar < /tmp/migration.sql
```

---

## 常用Docker MySQL命令

### 查看容器

```powershell
# 查看所有容器
docker ps -a

# 只看MySQL容器
docker ps | findstr mysql

# 查看容器详细信息
docker inspect mysql
```

### 进入MySQL容器

```powershell
# 方式1: 直接进入MySQL
docker exec -it mysql mysql -uroot -p spirit_radar

# 方式2: 进入容器shell
docker exec -it mysql bash
```

### 执行SQL命令

```powershell
# 执行单条命令
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "SHOW TABLES;"

# 执行SQL文件
docker exec -i mysql mysql -uroot -p你的密码 spirit_radar < your-file.sql

# 从容器内部执行
docker exec mysql mysql -uroot -p你的密码 spirit_radar < /tmp/migration.sql
```

### 备份和恢复

```powershell
# 备份数据库
docker exec mysql mysqldump -uroot -p你的密码 spirit_radar > backup.sql

# 恢复数据库
docker exec -i mysql mysql -uroot -p你的密码 spirit_radar < backup.sql
```

---

## 完整迁移步骤

### Step 1: 准备

```powershell
cd apps\backend

# 检查Docker状态
docker ps

# 检查迁移文件
Get-Content prisma\migrations\20251126_message_features.sql | Select-Object -First 10
```

### Step 2: 执行迁移

**选项A: 使用脚本**
```powershell
.\scripts\run-migration-docker.ps1
```

**选项B: 手动执行**
```powershell
# 假设容器名为 mysql，密码为 123456

# 1. 复制文件到容器
docker cp prisma\migrations\20251126_message_features.sql mysql:/tmp/migration.sql

# 2. 执行迁移
docker exec -i mysql mysql -uroot -p123456 spirit_radar < prisma\migrations\20251126_message_features.sql

# 或者用管道
Get-Content prisma\migrations\20251126_message_features.sql | docker exec -i mysql mysql -uroot -p123456 spirit_radar
```

### Step 3: 验证

```powershell
# 查看创建的表
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "SHOW TABLES LIKE 'message_%';"

# 查看表结构
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "DESCRIBE message_favorites;"

# 查看所有新表
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "
SELECT TABLE_NAME, CREATE_TIME 
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'spirit_radar' 
AND TABLE_NAME LIKE 'message_%' 
OR TABLE_NAME LIKE '%waveform%' 
OR TABLE_NAME LIKE 'video_%';
"
```

### Step 4: 生成Prisma Client

```powershell
npx prisma generate
```

---

## 常见问题

### Q: 找不到MySQL容器？

```powershell
# 查看所有容器
docker ps -a

# 查找MySQL容器（可能名称不同）
docker ps -a | findstr -i mysql
docker ps -a | findstr -i maria
```

### Q: 容器未运行？

```powershell
# 启动容器（替换为实际容器名）
docker start mysql

# 查看日志
docker logs mysql

# 重启容器
docker restart mysql
```

### Q: 密码错误？

```powershell
# 检查环境变量
docker inspect mysql | findstr -i password

# 或查看docker-compose.yml
Get-Content docker-compose.yml | findstr -i password
```

### Q: 执行失败？

```powershell
# 查看容器日志
docker logs mysql --tail 50

# 进入容器手动执行
docker exec -it mysql bash
mysql -uroot -p
USE spirit_radar;
SOURCE /tmp/migration.sql;
```

---

## 一键执行命令

复制粘贴这个命令（修改容器名和密码）：

```powershell
# 替换 YOUR_CONTAINER_NAME 和 YOUR_PASSWORD
$CONTAINER="mysql"; $PASSWORD="123456"; docker cp prisma\migrations\20251126_message_features.sql ${CONTAINER}:/tmp/migration.sql && docker exec $CONTAINER mysql -uroot -p$PASSWORD spirit_radar -e "source /tmp/migration.sql" && docker exec $CONTAINER mysql -uroot -p$PASSWORD spirit_radar -e "SHOW TABLES LIKE 'message_%';"
```

---

## 验证清单

执行完迁移后，验证以下内容：

- [ ] message_favorites 表已创建
- [ ] message_forwards 表已创建
- [ ] message_recalls 表已创建
- [ ] message_search_index 表已创建
- [ ] audio_waveforms 表已创建
- [ ] video_preload_cache 表已创建
- [ ] 触发器已创建（tr_message_insert_search_index）
- [ ] 事件已创建（evt_daily_cleanup）
- [ ] 视图已创建（v_user_favorite_stats）
- [ ] 存储过程已创建（sp_cleanup_expired_data）

**验证命令**:
```powershell
docker exec mysql mysql -uroot -p你的密码 spirit_radar -e "
SHOW TABLES;
SHOW TRIGGERS;
SHOW EVENTS;
SELECT ROUTINE_NAME FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = 'spirit_radar';
"
```

---

## 回滚迁移

如果需要回滚：

```powershell
# 进入MySQL
docker exec -it mysql mysql -uroot -p spirit_radar

# 执行回滚
DROP TABLE IF EXISTS message_favorites;
DROP TABLE IF EXISTS message_forwards;
DROP TABLE IF EXISTS message_recalls;
DROP TABLE IF EXISTS message_search_index;
DROP TABLE IF EXISTS audio_waveforms;
DROP TABLE IF EXISTS video_preload_cache;
DROP VIEW IF EXISTS v_user_favorite_stats;
DROP TRIGGER IF EXISTS tr_message_insert_search_index;
DROP EVENT IF EXISTS evt_daily_cleanup;
DROP PROCEDURE IF EXISTS sp_cleanup_expired_data;
```

---

**需要帮助？**
- 脚本: `scripts/run-migration-docker.ps1`
- 文档: `MIGRATION_GUIDE.md`
- 示例: `src/examples/message-service-demo.ts`
