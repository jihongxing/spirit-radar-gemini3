-- 消息功能增强数据库迁移 (PostgreSQL版本)
-- Message Features Enhancement Database Migration (PostgreSQL)

-- ============================================
-- 1. 消息收藏表 (Message Favorites Table)
-- ============================================
CREATE TABLE IF NOT EXISTS message_favorites (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    message_id VARCHAR(36) NOT NULL,
    conversation_id VARCHAR(36) NOT NULL,
    
    -- 消息快照 (Message Snapshot)
    message_type VARCHAR(50) NOT NULL,
    message_content TEXT,
    message_data JSONB,
    sender_id VARCHAR(36) NOT NULL,
    sender_name VARCHAR(100),
    
    -- 标签和分类 (Tags and Categories)
    tags JSONB,
    category VARCHAR(50),
    notes TEXT,
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 唯一约束 (Unique Constraint)
    CONSTRAINT uk_user_message UNIQUE (user_id, message_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON message_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_conversation_id ON message_favorites(conversation_id);
CREATE INDEX IF NOT EXISTS idx_favorites_message_type ON message_favorites(message_type);
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON message_favorites(created_at);
CREATE INDEX IF NOT EXISTS idx_favorites_category ON message_favorites(category);

-- ============================================
-- 2. 消息转发记录表 (Message Forward Records)
-- ============================================
CREATE TABLE IF NOT EXISTS message_forwards (
    id VARCHAR(36) PRIMARY KEY,
    original_message_id VARCHAR(36) NOT NULL,
    original_conversation_id VARCHAR(36) NOT NULL,
    forward_to_conversation_id VARCHAR(36) NOT NULL,
    forward_by_user_id VARCHAR(36) NOT NULL,
    
    -- 转发消息ID (Forwarded Message ID)
    forwarded_message_id VARCHAR(36),
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_forwards_original_message ON message_forwards(original_message_id);
CREATE INDEX IF NOT EXISTS idx_forwards_forward_by_user ON message_forwards(forward_by_user_id);
CREATE INDEX IF NOT EXISTS idx_forwards_created_at ON message_forwards(created_at);

-- ============================================
-- 3. 消息撤回记录表 (Message Recall Records)
-- ============================================
CREATE TABLE IF NOT EXISTS message_recalls (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL,
    conversation_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    
    -- 消息快照 (Message Snapshot)
    message_content TEXT,
    message_data JSONB,
    
    -- 撤回信息 (Recall Info)
    recall_reason VARCHAR(200),
    can_re_edit BOOLEAN DEFAULT TRUE,
    
    -- 时间戳 (Timestamps)
    original_send_time TIMESTAMP,
    recalled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_recalls_message_id ON message_recalls(message_id);
CREATE INDEX IF NOT EXISTS idx_recalls_user_id ON message_recalls(user_id);
CREATE INDEX IF NOT EXISTS idx_recalls_conversation_id ON message_recalls(conversation_id);
CREATE INDEX IF NOT EXISTS idx_recalls_recalled_at ON message_recalls(recalled_at);

-- ============================================
-- 4. 消息搜索索引表 (Message Search Index)
-- ============================================
CREATE TABLE IF NOT EXISTS message_search_index (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL UNIQUE,
    conversation_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    sender_id VARCHAR(36) NOT NULL,
    
    -- 搜索字段 (Search Fields)
    message_type VARCHAR(50) NOT NULL,
    content_text TEXT,
    content_keywords VARCHAR(500),
    
    -- 元数据 (Metadata)
    has_attachment BOOLEAN DEFAULT FALSE,
    attachment_type VARCHAR(50),
    file_name VARCHAR(255),
    
    -- 时间戳 (Timestamps)
    message_time TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_search_user_id ON message_search_index(user_id);
CREATE INDEX IF NOT EXISTS idx_search_conversation_id ON message_search_index(conversation_id);
CREATE INDEX IF NOT EXISTS idx_search_message_type ON message_search_index(message_type);
CREATE INDEX IF NOT EXISTS idx_search_message_time ON message_search_index(message_time);
CREATE INDEX IF NOT EXISTS idx_search_sender_id ON message_search_index(sender_id);

-- PostgreSQL全文搜索索引 (Full-text search)
CREATE INDEX IF NOT EXISTS idx_search_content_text ON message_search_index USING gin(to_tsvector('english', content_text));
CREATE INDEX IF NOT EXISTS idx_search_keywords ON message_search_index USING gin(to_tsvector('english', content_keywords));

-- ============================================
-- 5. 音频波形数据表 (Audio Waveform Data)
-- ============================================
CREATE TABLE IF NOT EXISTS audio_waveforms (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL UNIQUE,
    audio_url VARCHAR(500) NOT NULL,
    
    -- 波形数据 (Waveform Data)
    waveform_data JSONB NOT NULL,
    sample_rate INTEGER DEFAULT 44100,
    duration DECIMAL(10,2) NOT NULL,
    peaks_count INTEGER DEFAULT 100,
    
    -- 处理状态 (Processing Status)
    status VARCHAR(20) DEFAULT 'pending',
    error_message TEXT,
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_waveforms_message_id ON audio_waveforms(message_id);
CREATE INDEX IF NOT EXISTS idx_waveforms_status ON audio_waveforms(status);

-- ============================================
-- 6. 视频预加载缓存表 (Video Preload Cache)
-- ============================================
CREATE TABLE IF NOT EXISTS video_preload_cache (
    id VARCHAR(36) PRIMARY KEY,
    message_id VARCHAR(36) NOT NULL UNIQUE,
    video_url VARCHAR(500) NOT NULL,
    
    -- 预加载数据 (Preload Data)
    thumbnail_url VARCHAR(500) NOT NULL,
    preview_url VARCHAR(500),
    duration DECIMAL(10,2) NOT NULL,
    file_size BIGINT,
    resolution VARCHAR(20),
    
    -- CDN缓存 (CDN Cache)
    cdn_url VARCHAR(500),
    cdn_status VARCHAR(20) DEFAULT 'pending',
    
    -- 播放统计 (Play Statistics)
    play_count INTEGER DEFAULT 0,
    last_played_at TIMESTAMP,
    
    -- 时间戳 (Timestamps)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_video_message_id ON video_preload_cache(message_id);
CREATE INDEX IF NOT EXISTS idx_video_cdn_status ON video_preload_cache(cdn_status);
CREATE INDEX IF NOT EXISTS idx_video_play_count ON video_preload_cache(play_count);

-- ============================================
-- 7. 创建函数 - 更新 updated_at 时间戳
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为message_favorites表创建触发器
CREATE TRIGGER update_message_favorites_updated_at BEFORE UPDATE
    ON message_favorites FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 为audio_waveforms表创建触发器
CREATE TRIGGER update_audio_waveforms_updated_at BEFORE UPDATE
    ON audio_waveforms FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 为video_preload_cache表创建触发器
CREATE TRIGGER update_video_preload_cache_updated_at BEFORE UPDATE
    ON video_preload_cache FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 8. 创建视图 - 用户收藏统计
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
-- 完成迁移
-- ============================================
SELECT 'Message features database migration completed successfully!' as status;
