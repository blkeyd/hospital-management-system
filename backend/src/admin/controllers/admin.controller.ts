import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put, UseFilters, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { AdminService } from '../services/admin.service';
import { AdminRolesGuard } from '../security/admin-roles.guard';
import { AdminExceptionFilter } from '../security/admin-exception.filter';
import { AdminLoginDto, AssignPermissionsDto, CreatePermissionDto, CreateUserDto, UpdateStatusDto, UpdateUserDto, ResetPasswordDto } from '../dto/admin-form.dto';

@Controller('admin')
@UseFilters(AdminExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: AdminLoginDto) {
    return this.adminService.login(dto);
  }
  

  @Get('users')
  @UseGuards(AdminRolesGuard)
  getUsers() {
    return this.adminService.getUsers();
  }

  @Get('users/:id')
  @UseGuards(AdminRolesGuard)
  getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.getUserById(id);
  }

  @Post('users')
  @UseGuards(AdminRolesGuard)
  createUser(@Body() dto: CreateUserDto) {
    return this.adminService.createUser(dto);
  }

  @Put('users/:id')
  @UseGuards(AdminRolesGuard)
  updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.adminService.updateUser(id, dto);
  }

  @Patch('users/:id/status')
  @UseGuards(AdminRolesGuard)
  updateUserStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.adminService.updateUserStatus(id, dto);
  }

  @Delete('users/:id')
  @UseGuards(AdminRolesGuard)
  deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteUser(id);
  }

  @Post('permissions')
  @UseGuards(AdminRolesGuard)
  createPermission(@Body() dto: CreatePermissionDto) {
    return this.adminService.createPermission(dto);
  }

  @Get('permissions')
  @UseGuards(AdminRolesGuard)
  getPermissions() {
    return this.adminService.getPermissions();
  }

  @Put('users/:id/permissions')
  @UseGuards(AdminRolesGuard)
  assignPermissions(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AssignPermissionsDto) {
    return this.adminService.assignPermissions(id, dto);
  }

  @Get('users/:id/permissions')
  @UseGuards(AdminRolesGuard)
  getUserPermissions(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.getUserPermissions(id);
  }


  @Patch('users/:id/password')
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.adminService.resetPassword(id, dto);
  }
}