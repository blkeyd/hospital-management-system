import { Catch } from '@nestjs/common';
import { HttpExceptionFilter } from '../../shared-core/filters/http-exception.filter';

@Catch()
export class ReceptionistExceptionFilter extends HttpExceptionFilter {}