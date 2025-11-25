-- 消息功能增强数据库迁移
-- Message Features Enhancement Database Migration

-- ============================================
-- 1. 消息收藏表 (Message Favorites Table)
-- ============================================
CREATE TABLE IF NOT EXISTS message_favorites (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    message_id VARCHAR(36) NOT NULL,
    conversation_id VARCHAR(36) NOT NULL,
    
    -- 消息快照 (Message Snapshot)
    message_type VARCHAR(50) NOT NULL,          -- TEXT, IMAGE, VOICE, VIDEO, etc.
    message_content TEXT,                       -- 消息内容快照
    message_data JSON,                          -- 消息数据（图片URL、语音URL等）
    sender_id VARCHAR(36) NOT NULL,             -- 发送者ID
    sender_name VARCHAR(100),                   -- 发送者名称
    
    -- 标签和分类 (Tags and Categories)
    tags JSON,                                  -- 标签数组 ["重要", "工作"]
    category VARCHAR(50),                       -- 分类 (work, life, study)
    notes TEXT,                                 -- 备注
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- 索引 (Indexes)
    INDEX idx_user_id (user_id),
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_message_type (message_type),
    INDEX idx_created_at (created_at),
    INDEX idx_category (category),
    
    -- 唯一约束 (Unique Constraint)
    UNIQUE KEY uk_user_message (user_id, message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. 消息转发记录表 (Message Forward Records)
-- ============================================
CREATE TABLE IF NOT EXISTS message_forwards (
    id VARCHAR(36) PRIMARY KEY,
    original_message_id VARCHAR(36) NOT NULL,   -- 原始消息ID
    original_conversation_id VARCHAR(36) NOT NULL, -- 原始会话ID
    forward_to_conversation_id VARCHAR(36) NOT NULL, -- 目标会话ID
    forward_by_user_id VARCHAR(36) NOT NULL,    -- 转发用户ID
    
    -- 转发消息ID (Forwarded Message ID)
    forwarded_message_id VARCHAR(36),           -- 新生成的消息ID
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引 (Indexes)
    INDEX idx_original_message (original_message_id),
    INDEX idx_forward_by_user (forward_by_user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. 消息撤回记录表 (Message Recall Records)
-- ============================================
CREATE TABLE IF NOT EXISTS message_recalls (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL,            -- 被撤回的消息ID
    conversation_id VARCHAR(36) NOT NULL,       -- 会话ID
    user_id VARCHAR(36) NOT NULL,               -- 撤回用户ID
    
    -- 消息快照 (Message Snapshot)
    message_content TEXT,                       -- 原消息内容（用于恢复）
    message_data JSON,                          -- 原消息数据
    
    -- 撤回信息 (Recall Info)
    recall_reason VARCHAR(200),                 -- 撤回原因
    can_re_edit BOOLEAN DEFAULT TRUE,           -- 是否可重新编辑
    
    -- 时间戳 (Timestamps)
    original_send_time TIMESTAMP,               -- 原消息发送时间
    recalled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- 撤回时间
    
    -- 索引 (Indexes)
    INDEX idx_message_id (message_id),
    INDEX idx_user_id (user_id),
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_recalled_at (recalled_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. 消息搜索索引表 (Message Search Index)
-- ============================================
CREATE TABLE IF NOT EXISTS message_search_index (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL,            -- 消息ID
    conversation_id VARCHAR(36) NOT NULL,       -- 会话ID
    user_id VARCHAR(36) NOT NULL,               -- 用户ID（消息所属的用户）
    sender_id VARCHAR(36) NOT NULL,             -- 发送者ID
    
    -- 搜索字段 (Search Fields)
    message_type VARCHAR(50) NOT NULL,          -- 消息类型
    content_text TEXT,                          -- 文本内容（用于全文搜索）
    content_keywords VARCHAR(500),              -- 关键词（空格分隔）
    
    -- 元数据 (Metadata)
    has_attachment BOOLEAN DEFAULT FALSE,       -- 是否有附件
    attachment_type VARCHAR(50),                -- 附件类型 (image, video, file)
    file_name VARCHAR(255),                     -- 文件名
    
    -- 时间戳 (Timestamps)
    message_time TIMESTAMP NOT NULL,            -- 消息时间
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 全文索引 (Fulltext Index)
    FULLTEXT INDEX ft_content_text (content_text),
    FULLTEXT INDEX ft_keywords (content_keywords),
    FULLTEXT INDEX ft_filename (file_name),
    
    -- 普通索引 (Regular Indexes)
    INDEX idx_user_id (user_id),
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_message_type (message_type),
    INDEX idx_message_time (message_time),
    INDEX idx_sender_id (sender_id),
    
    -- 唯一约束 (Unique Constraint)
    UNIQUE KEY uk_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. 音频波形数据表 (Audio Waveform Data)
-- ============================================
CREATE TABLE IF NOT EXISTS audio_waveforms (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL,            -- 关联的消息ID
    audio_url VARCHAR(500) NOT NULL,            -- 音频文件URL
    
    -- 波形数据 (Waveform Data)
    waveform_data JSON NOT NULL,               -- 波形数据点数组 [0.5, 0.8, 0.3, ...]
    sample_rate INT DEFAULT 44100,              -- 采样率
    duration DECIMAL(10,2) NOT NULL,            -- 时长（秒）
    peaks_count INT DEFAULT 100,                -- 波形峰值点数
    
    -- 处理状态 (Processing Status)
    status VARCHAR(20) DEFAULT 'pending',       -- pending, processing, completed, failed
    error_message TEXT,                         -- 错误信息
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- 索引 (Indexes)
    INDEX idx_message_id (message_id),
    INDEX idx_status (status),
    
    -- 唯一约束 (Unique Constraint)
    UNIQUE KEY uk_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. 视频预加载缓存表 (Video Preload Cache)
-- ============================================
CREATE TABLE IF NOT EXISTS video_preload_cache (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL,            -- 关联的消息ID
    video_url VARCHAR(500) NOT NULL,            -- 视频文件URL
    
    -- 预加载数据 (Preload Data)
    thumbnail_url VARCHAR(500) NOT NULL,        -- 缩略图URL
    preview_url VARCHAR(500),                   -- 预览视频URL（低质量）
    duration DECIMAL(10,2) NOT NULL,            -- 时长（秒）
    file_size BIGINT,                           -- 文件大小（字节）
    resolution VARCHAR(20),                     -- 分辨率 (1920x1080)
    
    -- CDN缓存 (CDN Cache)
    cdn_url VARCHAR(500),                       -- CDN加速URL
    cdn_status VARCHAR(20) DEFAULT 'pending',   -- pending, cached, failed
    
    -- 播放统计 (Play Statistics)
    play_count INT DEFAULT 0,                   -- 播放次数
    last_played_at TIMESTAMP,                   -- 最后播放时间
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- 索引 (Indexes)
    INDEX idx_message_id (message_id),
    INDEX idx_cdn_status (cdn_status),
    INDEX idx_play_count (play_count),
    
    -- 唯一约束 (Unique Constraint)
    UNIQUE KEY uk_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. 创建触发器 - 自动更新搜索索引
-- ============================================
DELIMITER $$

CREATE TRIGGER IF NOT EXISTS tr_message_insert_search_index
AFTER INSERT ON messages
FOR EACH ROW
BEGIN
    DECLARE content_text TEXT;
    DECLARE keywords VARCHAR(500);
    DECLARE msg_type VARCHAR(50);
    
    -- 提取文本内容
    SET content_text = JSON_UNQUOTE(JSON_EXTRACT(NEW.content, '$.content'));
    SET msg_type = JSON_UNQUOTE(JSON_EXTRACT(NEW.content, '$.type'));
    
    -- 生成关键词
    SET keywords = CONCAT_WS(' ', 
        content_text,
        JSON_UNQUOTE(JSON_EXTRACT(NEW.content, '$.fileName')),
        JSON_UNQUOTE(JSON_EXTRACT(NEW.content, '$.address'))
    );
    
    -- 插入搜索索引
    INSERT INTO message_search_index (
        id,
        message_id,
        conversation_id,
        user_id,
        sender_id,
        message_type,
        content_text,
        content_keywords,
        has_attachment,
        attachment_type,
        file_name,
        message_time
    ) VALUES (
        UUID(),
        NEW.id,
        NEW.conversation_id,
        NEW.recv_id,  -- 接收者作为搜索所属用户
        NEW.send_id,
        COALESCE(msg_type, 'TEXT'),
        content_text,
        keywords,
        msg_type IN ('IMAGE', 'VIDEO', 'VOICE', 'FILE'),
        msg_type,
        JSON_UNQUOTE(JSON_EXTRACT(NEW.content, '$.fileName')),
        FROM_UNIXTIME(NEW.send_time / 1000)
    );
END$$

DELIMITER ;

-- ============================================
-- 8. 创建存储过程 - 批量清理过期数据
-- ============================================
DELIMITER $$

CREATE PROCEDURE IF NOT EXISTS sp_cleanup_expired_data()
BEGIN
    -- 清理90天前的转发记录
    DELETE FROM message_forwards 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
    
    -- 清理30天前的撤回记录
    DELETE FROM message_recalls 
    WHERE recalled_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
    
    -- 清理播放次数为0且创建超过7天的视频预加载缓存
    DELETE FROM video_preload_cache 
    WHERE play_count = 0 
    AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
    
    -- 清理失败的波形生成记录（超过3天）
    DELETE FROM audio_waveforms 
    WHERE status = 'failed' 
    AND created_at < DATE_SUB(NOW(), INTERVAL 3 DAY);
END$$

DELIMITER ;

-- ============================================
-- 9. 创建视图 - 用户收藏统计
-- ============================================
CREATE OR REPLACE VIEW v_user_favorite_stats AS
SELECT 
    user_id,
    COUNT(*) as total_favorites,
    COUNT(CASE WHEN message_type = 'TEXT' THEN 1 END) as text_count,
    COUNT(CASE WHEN message_type = 'IMAGE' THEN 1 END) as image_count,
    COUNT(CASE WHEN message_type = 'VOICE' THEN 1 END) as voice_count,
    COUNT(CASE WHEN message_type = 'VIDEO' THEN 1 END) as video_count,
    COUNT(CASE WHEN message_type = 'FILE' THEN 1 END) as file_count,
    COUNT(CASE WHEN category = 'work' THEN 1 END) as work_count,
    COUNT(CASE WHEN category = 'life' THEN 1 END) as life_count,
    MAX(created_at) as last_favorite_at
FROM message_favorites
GROUP BY user_id;

-- ============================================
-- 10. 创建事件 - 定时清理任务
-- ============================================
CREATE EVENT IF NOT EXISTS evt_daily_cleanup
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY + INTERVAL 2 HOUR
DO
    CALL sp_cleanup_expired_data();

-- ============================================
-- 完成迁移
-- ============================================
SELECT 'Message features database migration completed successfully!' as status;
