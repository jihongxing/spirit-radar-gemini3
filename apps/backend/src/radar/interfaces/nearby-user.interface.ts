/**
 * 附近用户信息接口
 * Nearby User Interface
 */
export interface NearbyUser {
    /**
     * 用户 ID (User ID)
     */
    id: string;

    /**
     * 昵称 (Nickname)
     */
    nickname: string;

    /**
     * 头像 URL (Avatar URL)
     */
    avatar: string;

    /**
     * 性别 (Gender)
     */
    gender: string;

    /**
     * 年龄（根据出生年份计算）(Age)
     */
    age?: number;

    /**
     * 个人简介 (Bio)
     */
    bio?: string;

    /**
     * 精神标签 (Spirit Tags)
     */
    spiritTags: string[];

    /**
     * 距离（公里）(Distance in KM)
     */
    distance: number;

    /**
     * 匹配得分（0-1）(Match Score)
     */
    matchScore: number;

    /**
     * 地理得分（0-1）(Geo Score)
     */
    geoScore: number;

    /**
     * 精神得分（0-1）(Spirit Score)
     */
    spiritScore: number;

    /**
     * 活跃得分（0-1）(Active Score)
     */
    activeScore: number;

    /**
     * 用户状态 (Status)
     * online/recharging/resonating/lost
     */
    status: string;

    /**
     * 精神等级 (Spirit Level)
     */
    spiritLevel: number;

    /**
     * 是否在线 (Is Online)
     */
    isOnline: boolean;
}

/**
 * 匹配得分详情
 * Match Score Details
 */
export interface MatchScoreDetails {
    geoScore: number;
    spiritScore: number;
    activeScore: number;
    totalScore: number;
}
