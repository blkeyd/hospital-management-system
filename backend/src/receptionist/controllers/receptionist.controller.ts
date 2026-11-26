import {
  Body, Controller, Get, Param, ParseUUIDPipe, Put, Req,
  UseFilters, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { ReceptionistService } from '../services/receptionist.service';
import {
  AppointmentViewerGuard, ReceptionistRolesGuard,
} from '../security/receptionist-roles.guard';
import { ReceptionistExceptionFilter } from '../security/receptionist-exception.filter';
import { UpdateReceptionistProfileDto } from '../dto/receptionist-form.dto';

@Controller('receptionists')
@UseFilters(ReceptionistExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class ReceptionistController {
  constructor(private readonly receptionistService: ReceptionistService) {}

  @Get()
  @UseGuards(AppointmentViewerGuard)
  getReceptionists() {
    return this.receptionistService.getReceptionists();
  }

  @Get('me')
  @UseGuards(ReceptionistRolesGuard)
  getMyProfile(@Req() req: any) {
    return this.receptionistService.getMyProfile(req.user.sub);
  }

  @Put('me')
  @UseGuards(ReceptionistRolesGuard)
  updateMyProfile(@Req() req: any, @Body() dto: UpdateReceptionistProfileDto) {
    return this.receptionistService.updateMyProfile(req.user.sub, dto);
  }

  @Get(':id')
  @UseGuards(AppointmentViewerGuard)
  getReceptionistById(@Param('id', ParseUUIDPipe) id: string) {
    return this.receptionistService.getReceptionistById(id);
  }
}