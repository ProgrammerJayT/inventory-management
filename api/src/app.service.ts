import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'Inventory Management System API',
      timestamp: new Date().toISOString(),
    };
  }
}
