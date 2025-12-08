// src/app.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';

@Controller('leads')
export class AppController {
  constructor(private readonly appService: AppService, private prisma: PrismaService) { }
  
  // @Get('tables')
  // async getTables() {
  //   try {
  //     const allTables = await this.prisma.$queryRaw`
  //       SELECT 
  //         schemaname,
  //         tablename,
  //         tableowner
  //       FROM pg_tables 
  //       WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
  //       ORDER BY schemaname, tablename
  //     `;

  //     // const dansTables = await this.prisma.$queryRaw`
  //     //   SELECT 
  //     //     tablename,
  //     //     (SELECT COUNT(*) FROM "dans_multi_pro"."Lead") as lead_count
  //     //   FROM pg_tables 
  //     //   WHERE schemaname = 'dans_multi_pro'
  //     //   ORDER BY tablename
  //     // `;

  //     return {
  //       status: 200,
  //       data: {
  //         all_tables: allTables,
  //         // dans_multi_pro_tables: dansTables,
  //       },
  //       message: 'Database tables retrieved successfully',
  //     };
  //   } catch (error) {
  //     return {
  //       status: 500,
  //       error: error.message,
  //       message: 'Failed to retrieve tables',
  //     };
  //   }
  // }

  @Get('getLeads')
  async getAllLeads() {
    try {
      console.log('Fetching all leads');
      const leads = await this.appService.getLeads();
      return {
        status: 200,
        data: leads,
        message: 'Leads retrieved successfully'
      };
    } catch (error) {
      throw new HttpException(
        'Failed to retrieve leads',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('createLeads')
  async createLeads(
    @Body()
    body: {
      campaignId: string;
      name: string;
      email: string;
    }
  ) {
    try {
      if (body.campaignId && body.name && body.email) {
        const lead = await this.appService.createLead(body);
        return {
          status: 200,
          data: lead,
          message: 'Lead created successfully'
        };
      } else {
        return {
          status: 201,
          message: 'Please provide all required fields'
        };
      }
    } catch (error) {
      if (error.code === 'P2002') { // Unique constraint violation
        throw new HttpException(
          'Email already exists',
          HttpStatus.CONFLICT
        );
      }
      throw new HttpException(
        'Failed to create lead',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}