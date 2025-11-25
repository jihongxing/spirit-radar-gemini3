import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { OpenimService } from './openim.service';

/**
 * OpenIM Module
 */
@Module({
    imports: [HttpModule, ConfigModule],
    providers: [OpenimService],
    exports: [OpenimService],
})
export class OpenimModule { }
