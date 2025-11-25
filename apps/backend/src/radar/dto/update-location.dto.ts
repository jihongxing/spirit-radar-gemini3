import { IsNumber, IsOptional, Min, Max } from 'class-validator';

/**
 * 位置上报 DTO
 * Location Update DTO
 */
export class UpdateLocationDto {
    /**
     * 纬度 (Latitude)
     * 范围：-90 到 90
     */
    @IsNumber()
    @Min(-90)
    @Max(90)
    lat: number;

    /**
     * 经度 (Longitude)
     * 范围：-180 到 180
     */
    @IsNumber()
    @Min(-180)
    @Max(180)
    lng: number;

    /**
     * 城市名称（可选）(City Name - Optional)
     */
    @IsOptional()
    city?: string;
}
