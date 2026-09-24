import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, UseFilters, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { DepartmentService } from '../services/department.service';
import { AdminRolesGuard } from '../security/admin-roles.guard';
import { AdminExceptionFilter } from '../security/admin-exception.filter';
import { CreateDepartmentDto, UpdateDepartmentDto } from '../dto/department.dto';

@Controller('departments')
@UseFilters(AdminExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
@UseGuards(AdminRolesGuard)
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.departmentService.createDepartment(dto);
  }

  @Get()
  getDepartments() {
    return this.departmentService.getDepartments();
  }

  @Get(':id')
  getDepartmentById(@Param('id', ParseUUIDPipe) id: string) {
    return this.departmentService.getDepartmentById(id);
  }

  @Put(':id')
  updateDepartment(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateDepartmentDto) {
    return this.departmentService.updateDepartment(id, dto);
  }

  @Delete(':id')
  deleteDepartment(@Param('id', ParseUUIDPipe) id: string) {
    return this.departmentService.deleteDepartment(id);
  }

  @Put(':id/doctors/:doctorId')
  assignDoctor(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('doctorId', ParseUUIDPipe) doctorId: string,
  ) {
    return this.departmentService.assignDoctorToDepartment(doctorId, id);
  }
}