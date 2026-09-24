import { Controller, Get, Param, ParseUUIDPipe, UseFilters } from '@nestjs/common';
import { DepartmentService } from '../services/department.service';
import { AdminExceptionFilter } from '../security/admin-exception.filter';

@Controller('public')
@UseFilters(AdminExceptionFilter)
export class PublicController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Get('departments')
  getDepartments() {
    return this.departmentService.getDepartments();
  }

  @Get('departments/:id')
  getDepartmentById(@Param('id', ParseUUIDPipe) id: string) {
    return this.departmentService.getPublicDepartmentById(id);
  }
}