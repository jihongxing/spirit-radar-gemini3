import { IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 附近用户查询 DTO
 * Nearby Users Query DTO
 */
export class NearbyQueryDto {
    /**
     * 纬度 (Latitude)
     */
    @IsNumber()
    @Min(-90)
    @Max(90)
    @Type(() => Number)
    lat: number;

    /**
     * 经度 (Longitude)
     */
    @IsNumber()
    @Min(-180)
    @Max(180)
    @Type(() => Number)
    lng: number;

    /**
     * 搜索半径（公里）(Search Radius in KM)
     * 默认：5km，最大：20km
     */
    @IsOptional()
    @IsNumber()
    @Min(0.1)
    @Max(20)
    @Type(() => Number)
    radius?: number = 5;

    /**
     * 返回用户数量限制 (Limit)
     * 默认：50，最大：100
     */
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(100)
    @Type(() => Number)
    limit?: number = 50;

    /**
     * 最小匹配度（0-1）(Minimum Match Score)
     * 只返回匹配度 >= 此值的用户
     */
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1)
    @Type(() => Number)
    minMatchScore?: number = 0.3;
}
